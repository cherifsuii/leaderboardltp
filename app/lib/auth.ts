import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { NextRequest } from 'next/server';

const SALT_ROUNDS = 10;
const JWT_SECRET = process.env.JWT_SECRET || 'your-default-secret-key';

/**
 * Hashes a plaintext password using bcrypt.
 * @param password The plaintext password to hash.
 * @returns A promise that resolves to the hashed password.
 */
export async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, SALT_ROUNDS);
}

/**
 * Compares a plaintext password with a hash.
 * @param password The plaintext password.
 * @param hash The hash to compare against.
 * @returns A promise that resolves to true if the password matches the hash, false otherwise.
 */
export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(password, hash);
}

/**
 * Generates a JWT for an admin user.
 * @returns A JWT string.
 */
export function generateAdminToken(): string {
  const payload = { isAdmin: true };
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' }); // Token expires in 1 hour
}

/**
 * Verifies the JWT from the Authorization header of a request.
 * @param request The Next.js request object.
 * @returns The decoded token payload if valid, otherwise null.
 */
export function verifyAdminToken(request: NextRequest): { isAdmin: boolean } | null {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.substring(7); // Remove "Bearer " prefix
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (typeof decoded === 'object' && decoded !== null && 'isAdmin' in decoded && decoded.isAdmin === true) {
      return { isAdmin: true };
    }
    return null;
  } catch (error) {
    console.error('JWT verification failed:', error);
    return null;
  }
}