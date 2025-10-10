import { NextResponse } from 'next/server';
import { query } from '@/app/lib/db';
import { hashPassword } from '@/app/lib/auth';

export async function POST(req: Request) {
  try {
    const { name, email, phone, department, password } = await req.json();

    // 1. Validate input
    if (!name || !email || !department || !password) {
      return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
    }

    // Basic email validation
    if (!/^\S+@\S+\.\S+$/.test(email)) {
        return NextResponse.json({ message: 'Invalid email format' }, { status: 400 });
    }

    // 2. Check if email already exists
    const existingUser = await query('SELECT id FROM members WHERE email = ?', [email]);
    if (Array.isArray(existingUser) && existingUser.length > 0) {
      return NextResponse.json({ message: 'Email already registered' }, { status: 409 });
    }

    // 3. Hash the password
    const passwordHash = await hashPassword(password);

    // 4. Insert the new member into the database
    const result = await query(
      'INSERT INTO members (name, email, phone, department, password_hash, status) VALUES (?, ?, ?, ?, ?, ?)',
      [name, email, phone, department, passwordHash, 'pending']
    );

    return NextResponse.json({ message: 'Registration successful! Please wait for approval.' }, { status: 201 });

  } catch (error) {
    console.error('Registration Error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}