import { NextResponse, NextRequest } from 'next/server';
import { query } from '@/app/lib/db';
import { verifyAdminToken } from '@/app/lib/auth';

interface RouteParams {
  params: {
    id: string;
  };
}

export async function PATCH(req: NextRequest, { params }: RouteParams) {
  // 1. Verify the admin token
  const adminPayload = verifyAdminToken(req);
  if (!adminPayload) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = params;
    const { action } = await req.json();

    // 2. Validate the action
    if (action !== 'approve' && action !== 'reject') {
      return NextResponse.json({ message: 'Invalid action' }, { status: 400 });
    }

    const newStatus = action === 'approve' ? 'approved' : 'rejected';

    // 3. Update the member's status in the database
    const result = await query(
      'UPDATE members SET status = ? WHERE id = ?',
      [newStatus, id]
    );

    // Check if the update was successful
    if ((result as any).affectedRows === 0) {
        return NextResponse.json({ message: 'Member not found' }, { status: 404 });
    }

    return NextResponse.json({ message: `Member ${action}d successfully` }, { status: 200 });

  } catch (error) {
    console.error(`Failed to ${'action'} member:`, error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}