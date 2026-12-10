import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import { db } from './db.ts';
import type { AdminUserInfo } from '../src/types/site.ts';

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

export function hasAnyDbAdmin(): boolean {
  const row = db.prepare('SELECT COUNT(*) as c FROM admin_users').get() as { c: number };
  return row.c > 0;
}

export function createSession(admin: AdminUserInfo): string {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + SESSION_TTL_HOURS * 60 * 60 * 1000).toISOString();
  db.prepare(
    'INSERT INTO admin_sessions (token, admin_id, is_env_admin, env_email, expires_at) VALUES (?, ?, ?, ?, ?)'
  ).run(token, admin.id, admin.isEnvAdmin ? 1 : 0, admin.isEnvAdmin ? admin.email : null, expiresAt);
  return token;
}

export function deleteSession(token: string): void {
  db.prepare('DELETE FROM admin_sessions WHERE token = ?').run(token);
}

export function authenticateAdmin(identifier: string, password: string): AdminUserInfo | null {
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

  const row = db
    .prepare('SELECT * FROM admin_users WHERE lower(email) = ? OR lower(username) = ? LIMIT 1')
    .get(cleanId, cleanId) as Record<string, unknown> | undefined;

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

export function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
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

  const session = db
    .prepare('SELECT * FROM admin_sessions WHERE token = ? LIMIT 1')
    .get(token) as Record<string, unknown> | undefined;

  if (!session) {
    res.status(401).json({ error: 'Session expired or invalid. Please log in again.' });
    return;
  }

  const expiresAt = Date.parse(String(session.expires_at));
  if (Number.isNaN(expiresAt) || expiresAt < Date.now()) {
    db.prepare('DELETE FROM admin_sessions WHERE token = ?').run(token);
    res.status(401).json({ error: 'Session expired. Please log in again.' });
    return;
  }

  if (Number(session.is_env_admin) === 1) {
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

  const adminRow = db
    .prepare('SELECT id, email, username, full_name FROM admin_users WHERE id = ? LIMIT 1')
    .get(Number(session.admin_id)) as Record<string, unknown> | undefined;

  if (!adminRow) {
    db.prepare('DELETE FROM admin_sessions WHERE token = ?').run(token);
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
}
