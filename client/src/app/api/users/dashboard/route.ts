import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { getAuthUser } from '@/lib/server/auth';

export async function GET(_req: NextRequest) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json(
      { success: false, error: { code: 'UNAUTHORIZED', message: '请先登录' } },
      { status: 401 }
    );
  }

  const [assessmentCount, essayCount, mockExamCount, wordCount] = await Promise.all([
    prisma.assessment.count({ where: { userId: user.id } }),
    prisma.essay.count({ where: { userId: user.id } }),
    prisma.mockExam.count({ where: { userId: user.id } }),
    prisma.userWord.count({ where: { userId: user.id } }),
  ]);

  const fullUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { targetScore: true, examDate: true, name: true, id: true },
  });

  const daysUntilExam = fullUser?.examDate
    ? Math.max(0, Math.ceil((fullUser.examDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
    : null;

  return NextResponse.json({
    success: true,
    data: {
      user: {
        id: fullUser?.id,
        name: fullUser?.name,
        targetScore: fullUser?.targetScore,
        examDate: fullUser?.examDate?.toISOString() || null,
      },
      stats: {
        totalAssessments: assessmentCount,
        totalEssays: essayCount,
        totalMockExams: mockExamCount,
        wordsLearned: wordCount,
      },
      examInfo: {
        targetScore: fullUser?.targetScore,
        daysUntilExam,
      },
    },
  });
}
