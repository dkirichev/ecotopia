import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/admin-auth';
import { ADMIN_USERNAME } from '@/lib/admin';

/** GET /api/admin/users — list all users (excluding admin) */
export async function GET(req: NextRequest) {
  const auth = requireAdmin(req);
  if (!auth.ok) return auth.response;

  const users = await prisma.user.findMany({
    where: { NOT: { username: ADMIN_USERNAME } },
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
    orderBy: { createdAt: 'desc' },
  });

  // Extract key stats from gameState for the list view
  const usersWithStats = users.map((u) => {
    const gs = u.gameState as Record<string, unknown> | null;
    return {
      id: u.id,
      username: u.username,
      bio: u.bio,
      ecoScore: u.ecoScore,
      level: u.level,
      createdAt: u.createdAt,
      updatedAt: u.updatedAt,
      resources: gs?.resources ?? null,
      currentWorld: gs?.currentWorld ?? 'grasslands',
      prestigeLevel: gs?.prestigeLevel ?? 0,
      gridSize: gs?.gridSize ?? 6,
    };
  });

  return NextResponse.json({ users: usersWithStats });
}
