import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { AuthTokenPayload, User } from '@/types';
import { findUserById, findUserByEmail, createUser } from '@/lib/memoryStore';

const JWT_SECRET = process.env.JWT_SECRET || 'team-docs-secret-key-2024';
const JWT_EXPIRES_IN = '7d';

export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 10;
  return bcrypt.hash(password, saltRounds);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateToken(payload: AuthTokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

export function verifyToken(token: string): AuthTokenPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AuthTokenPayload;
    return decoded;
  } catch (error) {
    return null;
  }
}

export async function registerUser(
  email: string,
  password: string,
  name: string
): Promise<{ user: User; token: string } | { error: string }> {
  const existingUser = findUserByEmail(email);
  if (existingUser) {
    return { error: '该邮箱已被注册' };
  }

  const passwordHash = await hashPassword(password);
  const user = createUser(email, passwordHash, name);

  const payload: AuthTokenPayload = {
    userId: user.id,
    email: user.email,
    name: user.name,
    color: user.color,
  };

  const token = generateToken(payload);

  return {
    user: {
      id: user.id,
      name: user.name,
      color: user.color,
    },
    token,
  };
}

export async function loginUser(
  email: string,
  password: string
): Promise<{ user: User; token: string } | { error: string }> {
  const user = findUserByEmail(email);
  if (!user) {
    return { error: '邮箱或密码错误' };
  }

  const isValidPassword = await verifyPassword(password, user.passwordHash);
  if (!isValidPassword) {
    return { error: '邮箱或密码错误' };
  }

  const payload: AuthTokenPayload = {
    userId: user.id,
    email: user.email,
    name: user.name,
    color: user.color,
  };

  const token = generateToken(payload);

  return {
    user: {
      id: user.id,
      name: user.name,
      color: user.color,
    },
    token,
  };
}

export function getUserFromToken(token: string): User | null {
  const payload = verifyToken(token);
  if (!payload) return null;

  const user = findUserById(payload.userId);
  if (!user) return null;

  return {
    id: user.id,
    name: user.name,
    color: user.color,
  };
}

export function getTokenFromHeaders(headers: Headers): string | null {
  const authorization = headers.get('authorization');
  if (!authorization) return null;

  const parts = authorization.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') return null;

  return parts[1];
}
