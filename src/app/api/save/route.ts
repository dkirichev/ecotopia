import { prisma } from '@/lib/prisma';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { playerName, gameState } = body;

    if (!playerName || !gameState) {
      return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
    }

    const save = await prisma.gameSave.upsert({
      where: { playerName },
      update: { gameState },
      create: { playerName, gameState },
    });

    return NextResponse.json(save);
  } catch (error) {
    console.error('Save POST error:', error);
    return NextResponse.json({ error: 'Failed to save game' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const playerName = searchParams.get('playerName');

    if (!playerName) {
      return NextResponse.json({ error: 'Player name required' }, { status: 400 });
    }

    const save = await prisma.gameSave.findUnique({
      where: { playerName },
    });

    if (!save) {
      return NextResponse.json({ error: 'Save not found' }, { status: 404 });
    }

    return NextResponse.json(save);
  } catch (error) {
    console.error('Save GET error:', error);
    return NextResponse.json({ error: 'Failed to load game' }, { status: 500 });
  }
}
