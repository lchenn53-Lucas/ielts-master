import { NextResponse } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { getAuthUser } from '@/lib/server/auth';

export async function GET() {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ success: false, error: { code: 'UNAUTHORIZED', message: '请先登录' } }, { status: 401 });
  const exams = await prisma.mockExam.findMany({
    where: { userId: user.id },
    orderBy: { startedAt: 'desc' },
    take: 20,
  });
  return NextResponse.json({
    success: true,
    data: { exams: exams.map((e) => ({ id: e.id, type: e.type, status: e.status, totalScore: e.totalScore, startedAt: e.startedAt.toISOString(), completedAt: e.completedAt?.toISOString() })) },
  });
}
