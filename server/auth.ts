import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import {
  COLLECTIONS,
  getCollection,
  type AdminSessionDoc,
  type AdminUserDoc,
} from './db.js';
import type { AdminUserInfo } from '../src/types/site.js';

export interface AuthedRequest extends Request {
  admin?: AdminUserInfo;
  sessionToken?: string;
}

const SESSION_TTL_HOURS = 24;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function getEnvAdminConfig(): { email: string; password: string } | null {
  const email = (process.env.ADMIN_EMAIL || '').trim();
  const password = (process.env.ADMIN_PASSWORD || '').trim();
  if (email.length > 0 && password.length > 0) {
    return { email, password };
  }
  return null;
}

export async function hasAnyDbAdmin(): Promise<boolean> {
  const count = await getCollection<AdminUserDoc>(COLLECTIONS.adminUsers).countDocuments();
  return count > 0;
}

export async function createSession(admin: AdminUserInfo): Promise<string> {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresDate = new Date(Date.now() + SESSION_TTL_HOURS * 60 * 60 * 1000);
  await getCollection<AdminSessionDoc>(COLLECTIONS.adminSessions).insertOne({
    token,
    admin_id: admin.id,
    is_env_admin: Boolean(admin.isEnvAdmin),
    env_email: admin.isEnvAdmin ? admin.email : null,
    expires_at: expiresDate.toISOString(),
    expires_at_date: expiresDate,
    created_at: new Date().toISOString(),
  });
  return token;
}

export async function deleteSession(token: string): Promise<void> {
  await getCollection<AdminSessionDoc>(COLLECTIONS.adminSessions).deleteOne({ token });
}

export async function authenticateAdmin(
  identifier: string,
  password: string
): Promise<AdminUserInfo | null> {
  const cleanId = identifier.trim().toLowerCase();
  const envAdmin = getEnvAdminConfig();
  if (envAdmin) {
    const envEmailLower = envAdmin.email.toLowerCase();
    const envUsername = envEmailLower.split('@')[0];
    if (
      (cleanId === envEmailLower || cleanId === envUsername) &&
      timingSafeStringEqual(password, envAdmin.password)
    ) {
      return {
        id: 0,
        email: envAdmin.email,
        username: envUsername,
        full_name: 'Academic Plus Administrator',
        isEnvAdmin: true,
      };
    }
  }

  const row = await getCollection<AdminUserDoc>(COLLECTIONS.adminUsers).findOne({
    $or: [{ email: cleanId }, { username: cleanId }],
  });

  if (!row) return null;
  const ok = verifyPassword(password, String(row.password_hash));
  if (!ok) return null;

  return {
    id: Number(row.id),
    email: String(row.email),
    username: String(row.username),
    full_name: String(row.full_name || 'Administrator'),
    isEnvAdmin: false,
  };
}

export async function requireAdmin(
  req: AuthedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      res.status(401).json({ error: 'Invalid authentication token.' });
      return;
    }

    const sessionsCol = getCollection<AdminSessionDoc>(COLLECTIONS.adminSessions);
    const session = await sessionsCol.findOne({ token });

    if (!session) {
      res.status(401).json({ error: 'Session expired or invalid. Please log in again.' });
      return;
    }

    const expiresAt = Date.parse(String(session.expires_at));
    if (Number.isNaN(expiresAt) || expiresAt < Date.now()) {
      await sessionsCol.deleteOne({ token });
      res.status(401).json({ error: 'Session expired. Please log in again.' });
      return;
    }

    if (session.is_env_admin) {
      const email = String(session.env_email || 'admin@academicplus.in');
      req.admin = {
        id: 0,
        email,
        username: email.split('@')[0],
        full_name: 'Academic Plus Administrator',
        isEnvAdmin: true,
      };
      req.sessionToken = token;
      next();
      return;
    }

    const adminRow = await getCollection<AdminUserDoc>(COLLECTIONS.adminUsers).findOne(
      { id: Number(session.admin_id) },
      { projection: { id: 1, email: 1, username: 1, full_name: 1 } }
    );

    if (!adminRow) {
      await sessionsCol.deleteOne({ token });
      res.status(401).json({ error: 'Admin account not found.' });
      return;
    }

    req.admin = {
      id: Number(adminRow.id),
      email: String(adminRow.email),
      username: String(adminRow.username),
      full_name: String(adminRow.full_name || 'Administrator'),
      isEnvAdmin: false,
    };
    req.sessionToken = token;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({ error: 'Unable to verify authentication session.' });
  }
}
