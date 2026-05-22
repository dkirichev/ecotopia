import { prisma } from '@/lib/prisma';
import { NextRequest, NextResponse } from 'next/server';
import { ADMIN_USERNAME } from '@/lib/admin';

export async function GET() {
  try {
    const entries = await prisma.leaderboardEntry.findMany({
      where: { NOT: { playerName: ADMIN_USERNAME } },
      orderBy: { ecoScore: 'desc' },
      take: 50,
    });
    return NextResponse.json(entries);
  } catch (error) {
    console.error('Leaderboard GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch leaderboard' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      playerName,
      ecoScore,
      level,
      biodiversity,
      co2Level,
      airQuality,
      waterPurity,
      happiness,
      totalBuildings,
      prestigeLevel,
    } = body;

    if (!playerName || typeof ecoScore !== 'number') {
      return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
    }

    // Silently skip leaderboard entries for admin
    if (playerName === ADMIN_USERNAME) {
      return NextResponse.json({ skipped: true }, { status: 201 });
    }

    // Upsert: update if player exists with higher score, otherwise create
    const existing = await prisma.leaderboardEntry.findFirst({
      where: { playerName: playerName.slice(0, 20) },
    });

    let entry;
    if (existing) {
      // Only update if new score is higher
      if (ecoScore > existing.ecoScore) {
        entry = await prisma.leaderboardEntry.update({
          where: { id: existing.id },
          data: {
            ecoScore,
            level,
            biodiversity: biodiversity ?? 0,
            co2Level: co2Level ?? 0,
            airQuality: airQuality ?? 0,
            waterPurity: waterPurity ?? 0,
            happiness: happiness ?? 0,
            totalBuildings: totalBuildings ?? 0,
            prestigeLevel: prestigeLevel ?? 0,
          },
        });
      } else {
        entry = existing;
      }
    } else {
      entry = await prisma.leaderboardEntry.create({
        data: {
          playerName: playerName.slice(0, 20),
          ecoScore,
          level,
          biodiversity: biodiversity ?? 0,
          co2Level: co2Level ?? 0,
          airQuality: airQuality ?? 0,
          waterPurity: waterPurity ?? 0,
          happiness: happiness ?? 0,
          totalBuildings: totalBuildings ?? 0,
          prestigeLevel: prestigeLevel ?? 0,
        },
      });
    }

    return NextResponse.json(entry, { status: 201 });
  } catch (error) {
    console.error('Leaderboard POST error:', error);
    return NextResponse.json({ error: 'Failed to save score' }, { status: 500 });
  }
}
