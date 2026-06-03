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

  const userWords = await prisma.userWord.findMany({
    where: {
      userId: user.id,
      nextReview: { lte: new Date() },
    },
    include: {
      word: true,
    },
    orderBy: { nextReview: 'asc' },
    take: 30,
  });

  const words = userWords.map((uw) => ({
    id: uw.word.id,
    word: uw.word.word,
    phonetic: uw.word.phonetic,
    definition: uw.word.definition,
    translation: uw.word.translation,
    partOfSpeech: uw.word.partOfSpeech,
    level: uw.word.level,
    examples: JSON.parse(uw.word.examples as string),
    familiarity: uw.familiarity,
  }));

  return NextResponse.json({
    success: true,
    data: { words },
  });
}
