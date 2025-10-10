import { NextResponse } from 'next/server';
import { comparePassword, generateAdminToken } from '@/app/lib/auth';

// Hardcoded admin credentials
const ADMIN_EMAIL = 'admin@myclub.com';
// Bcrypt hash for "MySecureAdminPassword123!"
const ADMIN_PASSWORD_HASH = '$2b$10$kwTPVDlOaYJv7vcN3R9kX.A0Jd.evOczYq2RfSQnfcseKRxJXwfSK';


export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    // 1. Validate input
    if (!email || !password) {
      return NextResponse.json({ message: 'Email and password are required' }, { status: 400 });
    }

    // 2. Verify credentials
    const isEmailValid = email === ADMIN_EMAIL;
    const isPasswordValid = await comparePassword(password, ADMIN_PASSWORD_HASH);


    if (isEmailValid && isPasswordValid) {
      // 3. Generate JWT
      const token = generateAdminToken();
      return NextResponse.json({ token }, { status: 200 });
    } else {
      return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
    }

  } catch (error) {
    console.error('Admin Login Error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}