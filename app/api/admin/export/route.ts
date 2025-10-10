import { NextResponse, NextRequest } from 'next/server';
import { query } from '@/app/lib/db';
import { verifyAdminToken } from '@/app/lib/auth';

// Define a type for the member data from the database
interface ApprovedMember {
  id: number;
  name: string;
  email: string;
  phone: string;
  department: string;
  created_at: string;
}

export async function GET(req: NextRequest) {
  // 1. Verify the admin token from the Authorization header
  const adminPayload = verifyAdminToken(req);
  if (!adminPayload) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    // 2. Fetch approved members from the database
    const approvedMembers: any = await query(
      "SELECT id, name, email, phone, department, DATE_FORMAT(created_at, '%Y-%m-%d') as created_at FROM members WHERE status = 'approved' ORDER BY created_at ASC",
      []
    );

    // 3. Generate CSV data
    const headers = ['ID', 'Name', 'Email', 'Phone', 'Department', 'RegistrationDate'];
    const csvRows = [headers.join(',')];

    for (const member of approvedMembers) {
      const values = [
        member.id,
        `"${member.name.replace(/"/g, '""')}"`, // Handle quotes in names
        member.email,
        member.phone,
        member.department,
        member.created_at,
      ];
      csvRows.push(values.join(','));
    }

    const csvData = csvRows.join('\n');

    // 4. Set HTTP headers for CSV download
    const responseHeaders = new Headers();
    responseHeaders.set('Content-Type', 'text/csv');
    responseHeaders.set('Content-Disposition', 'attachment; filename="approved_members.csv"');

    return new NextResponse(csvData, {
      status: 200,
      headers: responseHeaders,
    });

  } catch (error) {
    console.error('Failed to export members:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}