import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { getAuthUser } from '@/lib/server/auth';

export async function GET(req: NextRequest) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json(
      { success: false, error: { code: 'UNAUTHORIZED', message: '请先登录' } },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(req.url);
  const level = searchParams.get('level');
  const search = searchParams.get('search');
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '20');

  const where: Record<string, unknown> = {};
  if (level) where.level = level;
  if (search) {
    where.OR = [
      { word: { contains: search } },
      { translation: { contains: search } },
    ];
  }

  const [words, total] = await Promise.all([
    prisma.word.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { word: 'asc' },
      include: {
        userWords: {
          where: { userId: user.id },
          select: { familiarity: true },
        },
      },
    }),
    prisma.word.count({ where }),
  ]);

  const wordItems = words.map((w) => ({
    id: w.id,
    word: w.word,
    phonetic: w.phonetic,
    definition: w.definition,
    translation: w.translation,
    partOfSpeech: w.partOfSpeech,
    level: w.level,
    examples: JSON.parse(w.examples as string),
    familiarity: w.userWords[0]?.familiarity || 0,
  }));

  return NextResponse.json({
    success: true,
    data: { words: wordItems, total, page, limit, totalPages: Math.ceil(total / limit) },
  });
}
