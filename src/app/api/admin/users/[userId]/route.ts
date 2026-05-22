import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/admin-auth';
import { ADMIN_USERNAME } from '@/lib/admin';

interface RouteContext {
  params: Promise<{ userId: string }>;
}

/** GET /api/admin/users/[userId] — get single user with full game state */
export async function GET(req: NextRequest, context: RouteContext) {
  const auth = requireAdmin(req);
  if (!auth.ok) return auth.response;

  const { userId } = await context.params;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      username: true,
      bio: true,
      ecoScore: true,
      level: true,
      gameState: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user || user.username === ADMIN_USERNAME) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  return NextResponse.json({ user });
}

/** PATCH /api/admin/users/[userId] — update user fields and/or game state */
export async function PATCH(req: NextRequest, context: RouteContext) {
  const auth = requireAdmin(req);
  if (!auth.ok) return auth.response;

  const { userId } = await context.params;

  // Don't allow modifying the admin account via this endpoint
  const target = await prisma.user.findUnique({ where: { id: userId }, select: { username: true } });
  if (!target || target.username === ADMIN_USERNAME) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  const body = await req.json();
  const { username, bio, level, ecoScore, gameState, password } = body;

  // Build update payload
  const updateData: Record<string, unknown> = {};
  if (username !== undefined) {
    // Validate username uniqueness
    if (username === ADMIN_USERNAME) {
      return NextResponse.json({ error: 'Cannot use reserved username' }, { status: 400 });
    }
    const existing = await prisma.user.findUnique({ where: { username } });
    if (existing && existing.id !== userId) {
      return NextResponse.json({ error: 'Username already taken' }, { status: 400 });
    }
    updateData.username = username;
  }
  if (bio !== undefined) updateData.bio = bio;
  if (level !== undefined) updateData.level = Number(level);
  if (ecoScore !== undefined) updateData.ecoScore = Number(ecoScore);
  if (password && typeof password === 'string' && password.length >= 4) {
    updateData.passwordHash = await bcrypt.hash(password, 10);
  }

  // Merge gameState fields if provided (partial update)
  if (gameState && typeof gameState === 'object') {
    const current = await prisma.user.findUnique({ where: { id: userId }, select: { gameState: true } });
    const currentGs = (current?.gameState as Record<string, unknown>) ?? {};
    const merged = { ...currentGs, ...gameState };
    // Ensure level is always in sync inside gameState
    if (level !== undefined) {
      merged.level = Number(level);
    }
    updateData.gameState = merged;
  } else if (level !== undefined) {
    // Even if no gameState object sent, sync level into existing gameState
    const current = await prisma.user.findUnique({ where: { id: userId }, select: { gameState: true } });
    const currentGs = (current?.gameState as Record<string, unknown>) ?? {};
    updateData.gameState = { ...currentGs, level: Number(level) };
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: updateData,
    select: {
      id: true,
      username: true,
      bio: true,
      ecoScore: true,
      level: true,
      gameState: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return NextResponse.json({ user: updated });
}

/** DELETE /api/admin/users/[userId] — delete user */
export async function DELETE(req: NextRequest, context: RouteContext) {
  const auth = requireAdmin(req);
  if (!auth.ok) return auth.response;

  const { userId } = await context.params;

  const target = await prisma.user.findUnique({ where: { id: userId }, select: { username: true } });
  if (!target || target.username === ADMIN_USERNAME) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  // Delete related records first
  await prisma.leaderboardEntry.deleteMany({ where: { playerName: target.username } });
  await prisma.gameSave.deleteMany({ where: { playerName: target.username } });
  await prisma.user.delete({ where: { id: userId } });

  return NextResponse.json({ ok: true });
}
