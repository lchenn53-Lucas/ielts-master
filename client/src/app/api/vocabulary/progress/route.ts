import { NextResponse } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { getAuthUser } from '@/lib/server/auth';

export async function GET() {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json(
      { success: false, error: { code: 'UNAUTHORIZED', message: '请先登录' } },
      { status: 401 }
    );
  }

  const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

  const [totalWords, userWordCounts, wordsByLevel] = await Promise.all([
    prisma.word.count(),
    prisma.userWord.count({ where: { userId: user.id, familiarity: { gte: 3 } } }),
    Promise.all(
      levels.map(async (level) => {
        const [count, learned] = await Promise.all([
          prisma.word.count({ where: { level } }),
          prisma.userWord.count({
            where: { userId: user.id, familiarity: { gte: 3 }, word: { level } },
          }),
        ]);
        return { level, count, learned };
      })
    ),
  ]);

  const reviewCount = await prisma.userWord.count({
    where: {
      userId: user.id,
      nextReview: { lte: new Date() },
    },
  });

  return NextResponse.json({
    success: true,
    data: {
      totalWords,
      learnedWords: userWordCounts,
      wordsByLevel,
      reviewCount,
    },
  });
}
