import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { getAuthUser } from '@/lib/server/auth';
import { z } from 'zod';

const reviewSchema = z.object({
  familiarity: z.number().int().min(1).max(5),
});

// Spaced repetition intervals in days: familiarity 1→1d, 2→3d, 3→7d, 4→14d, 5→30d
const INTERVALS = [0, 1, 3, 7, 14, 30];

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ wordId: string }> }
) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json(
      { success: false, error: { code: 'UNAUTHORIZED', message: '请先登录' } },
      { status: 401 }
    );
  }

  const { wordId } = await params;

  try {
    const body = await req.json();
    const { familiarity } = reviewSchema.parse(body);

    const now = new Date();
    const nextReview = new Date(now.getTime() + INTERVALS[familiarity] * 24 * 60 * 60 * 1000);

    const userWord = await prisma.userWord.upsert({
      where: {
        userId_wordId: {
          userId: user.id,
          wordId,
        },
      },
      update: {
        familiarity,
        lastReviewed: now,
        nextReview,
      },
      create: {
        userId: user.id,
        wordId,
        familiarity,
        lastReviewed: now,
        nextReview,
      },
    });

    return NextResponse.json({
      success: true,
      data: { familiarity: userWord.familiarity, nextReview: userWord.nextReview?.toISOString() },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: '参数错误', details: error.errors } },
        { status: 400 }
      );
    }
    throw error;
  }
}
