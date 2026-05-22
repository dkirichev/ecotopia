import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { isAdmin } from '@/lib/admin';

/**
 * Verify that the request comes from the admin account.
 * Returns the admin username on success, or a 403 response on failure.
 */
export function requireAdmin(req: NextRequest): { ok: true; username: string } | { ok: false; response: NextResponse } {
  const token = req.cookies.get('ecotopia-token')?.value;
  if (!token) {
    return { ok: false, response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
  }

  const payload = verifyToken(token);
  if (!payload || !isAdmin(payload.username)) {
    return { ok: false, response: NextResponse.json({ error: 'Forbidden — admin only' }, { status: 403 }) };
  }

  return { ok: true, username: payload.username };
}
