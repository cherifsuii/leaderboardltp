import { NextResponse, NextRequest } from 'next/server';
import { query } from '@/app/lib/db';
import { verifyAdminToken } from '@/app/lib/auth';

export async function GET(req: NextRequest) {
  // 1. Verify the admin token
  const adminPayload = verifyAdminToken(req);
  if (!adminPayload) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    // 2. Fetch pending members from the database
    const pendingMembers = await query(
      "SELECT id, name, email, phone, department, DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') as created_at FROM members WHERE status = 'pending' ORDER BY created_at ASC",
      []
    );

    return NextResponse.json(pendingMembers, { status: 200 });

  } catch (error) {
    console.error('Failed to fetch pending members:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}