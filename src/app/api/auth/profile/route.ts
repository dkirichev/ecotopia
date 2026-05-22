import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { verifyToken, signToken } from '@/lib/auth';

function getUser(req: NextRequest) {
  const token = req.cookies.get('ecotopia-token')?.value;
  if (!token) return null;
  return verifyToken(token);
}

export async function GET(req: NextRequest) {
  try {
    const payload = getUser(req);
    if (!payload) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        username: true,
        bio: true,
        ecoScore: true,
        level: true,
        createdAt: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ user });
  } catch (error) {
    console.error('Profile GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const payload = getUser(req);
    if (!payload) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const body = await req.json();
    const { bio, newUsername, newPassword, currentPassword } = body;

    const user = await prisma.user.findUnique({ where: { id: payload.userId } });
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Bio-only update (no password required)
    if (bio !== undefined && !newUsername && !newPassword) {
      if (typeof bio !== 'string' || bio.length > 200) {
        return NextResponse.json({ error: 'Bio must be 200 characters or less' }, { status: 400 });
      }
      const updated = await prisma.user.update({
        where: { id: payload.userId },
        data: { bio },
        select: { id: true, username: true, bio: true, ecoScore: true, level: true, createdAt: true },
      });
      return NextResponse.json({ user: updated });
    }

    // Username or password change requires currentPassword
    if (newUsername || newPassword) {
      if (!currentPassword) {
        return NextResponse.json({ error: 'Current password is required' }, { status: 400 });
      }

      const valid = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!valid) {
        return NextResponse.json({ error: 'Current password is incorrect' }, { status: 403 });
      }

      const data: Record<string, string> = {};

      if (newUsername) {
        if (typeof newUsername !== 'string' || newUsername.length < 3 || newUsername.length > 20) {
          return NextResponse.json({ error: 'Username must be 3-20 characters' }, { status: 400 });
        }
        const existing = await prisma.user.findUnique({ where: { username: newUsername } });
        if (existing && existing.id !== user.id) {
          return NextResponse.json({ error: 'Username is already taken' }, { status: 409 });
        }
        data.username = newUsername;
      }

      if (newPassword) {
        if (typeof newPassword !== 'string' || newPassword.length < 4) {
          return NextResponse.json({ error: 'Password must be at least 4 characters' }, { status: 400 });
        }
        data.passwordHash = await bcrypt.hash(newPassword, 10);
      }

      const updated = await prisma.user.update({
        where: { id: payload.userId },
        data,
        select: { id: true, username: true, bio: true, ecoScore: true, level: true, createdAt: true },
      });

      const response = NextResponse.json({ user: updated, usernameChanged: !!newUsername });

      // Issue new token if username changed
      if (newUsername) {
        const newToken = signToken({ userId: updated.id, username: updated.username });
        response.cookies.set('ecotopia-token', newToken, {
          httpOnly: true,
          sameSite: 'lax',
          maxAge: 60 * 60 * 24 * 30,
          path: '/',
        });
      }

      return response;
    }

    return NextResponse.json({ error: 'No valid fields to update' }, { status: 400 });
  } catch (error) {
    console.error('Profile PUT error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
