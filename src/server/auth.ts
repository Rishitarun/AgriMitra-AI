import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import type { Language } from '../i18n/languages.ts';
import { db } from './db.ts';

const TOKEN_SECRET = process.env.SESSION_SECRET || crypto.createHash('sha256').update(process.env.APPLET_ID || 'agrimitra-karnataka-secure-secret-2026').digest('hex');

export interface AuthenticatedUser {
  id: string;
  email: string | null;
  full_name: string;
  mobile_number: string;
  state: string;
  district: string;
  village: string;
  preferred_language: Language;
  profile_photo_url: string | null;
  account_status: 'active' | 'suspended';
  role: 'farmer' | 'admin';
  created_at: string;
}

export interface AuthedRequest extends Request {
  user?: AuthenticatedUser;
  sessionId?: string;
}

interface TokenPayload {
  sub: string;
  role: 'farmer' | 'admin';
  sid?: string;
  exp: number;
}

export function createSessionToken(userId: string, role: 'farmer' | 'admin', sid?: string): string {
  const payload: TokenPayload = {
    sub: userId,
    role,
    sid,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): TokenPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [encoded, sig] = parts;
    const expectedSig = crypto.createHmac('sha256', TOKEN_SECRET).update(encoded).digest('base64url');
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TokenPayload;
    if (!payload.sub || !payload.exp || payload.exp < Date.now()) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function extractTokenFromReq(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  const cookieHeader = req.headers.cookie;
  if (cookieHeader) {
    const cookies = cookieHeader.split(';').map(c => c.trim());
    for (const c of cookies) {
      if (c.startsWith('agrimitra_token=')) {
        return decodeURIComponent(c.slice('agrimitra_token='.length));
      }
    }
  }
  return null;
}

export function loadUserById(userId: string): AuthenticatedUser | null {
  const row = db.prepare(`
    SELECT p.id, p.email, p.full_name, p.mobile_number, p.state, p.district, p.village,
           p.preferred_language, p.profile_photo_url, p.account_status, p.created_at,
           r.role
    FROM profiles p
    LEFT JOIN user_roles r ON r.user_id = p.id
    WHERE p.id = ?
  `).get(userId) as (Omit<AuthenticatedUser, 'role'> & { role: 'farmer' | 'admin' | null }) | undefined;

  if (!row || !row.role) return null;
  return row as AuthenticatedUser;
}

export function inspectUserRecord(userId: string): { exists: boolean; hasRole: boolean; accountStatus?: string } {
  const row = db.prepare(`
    SELECT p.id, p.account_status, r.role
    FROM profiles p
    LEFT JOIN user_roles r ON r.user_id = p.id
    WHERE p.id = ?
  `).get(userId) as { id: string; account_status: string; role: string | null } | undefined;

  if (!row) return { exists: false, hasRole: false };
  return { exists: true, hasRole: !!row.role, accountStatus: row.account_status };
}

// Optional auth middleware (attaches req.user and req.sessionId if valid token present)
export function attachAuth(req: AuthedRequest, _res: Response, next: NextFunction) {
  const token = extractTokenFromReq(req);
  if (token) {
    const payload = verifySessionToken(token);
    if (payload) {
      const user = loadUserById(payload.sub);
      if (user && user.account_status === 'active') {
        req.user = user;
        req.sessionId = payload.sid;
      }
    }
  }
  next();
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    res.status(401).json({ error: 'UNAUTHORIZED', message: 'Authentication required. Please log in.' });
    return;
  }
  next();
}

export function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    res.status(401).json({ error: 'UNAUTHORIZED', message: 'Admin authentication required.' });
    return;
  }
  // Strictly check verified database role
  const roleRow = db.prepare('SELECT role FROM user_roles WHERE user_id = ?').get(req.user.id) as { role: string } | undefined;
  if (!roleRow || roleRow.role !== 'admin') {
    res.status(403).json({ error: 'FORBIDDEN', message: 'Access denied. Verified administrator role required.' });
    return;
  }
  next();
}
