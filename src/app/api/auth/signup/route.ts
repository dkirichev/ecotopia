import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { signToken } from '@/lib/auth';
import { isAdmin } from '@/lib/admin';

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json();

    if (!username || !password || username.length < 3 || password.length < 4) {
      return NextResponse.json({ error: 'Username (3+ chars) and password (4+ chars) required' }, { status: 400 });
    }

    if (username.length > 20) {
      return NextResponse.json({ error: 'Username max 20 characters' }, { status: 400 });
    }

    // Block signup with reserved admin username
    if (isAdmin(username)) {
      return NextResponse.json({ error: 'Username already taken' }, { status: 409 });
    }

    const existing = await prisma.user.findUnique({ where: { username } });
    if (existing) {
      return NextResponse.json({ error: 'Username already taken' }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { username, passwordHash },
    });

    const token = signToken({ userId: user.id, username: user.username });

    const response = NextResponse.json({ userId: user.id, username: user.username });
    response.cookies.set('ecotopia-token', token, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30, // 30 days
      path: '/',
    });
    return response;
  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
