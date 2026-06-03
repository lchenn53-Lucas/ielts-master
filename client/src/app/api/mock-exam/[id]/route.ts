import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { getAuthUser } from '@/lib/server/auth';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ success: false, error: { code: 'UNAUTHORIZED', message: '请先登录' } }, { status: 401 });
  const { id } = await params;
  const exam = await prisma.mockExam.findFirst({ where: { id, userId: user.id }, include: { sections: true } });
  if (!exam) return NextResponse.json({ success: false, error: { code: 'NOT_FOUND', message: '考试未找到' } }, { status: 404 });
  return NextResponse.json({
    success: true,
    data: {
      id: exam.id, type: exam.type, status: exam.status, totalScore: exam.totalScore,
      startedAt: exam.startedAt.toISOString(), completedAt: exam.completedAt?.toISOString(),
      sections: exam.sections.map((s) => ({ id: s.id, type: s.type, score: s.score, timeSpent: s.timeSpent })),
    },
  });
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ success: false, error: { code: 'UNAUTHORIZED', message: '请先登录' } }, { status: 401 });
  const { id } = await params;
  try {
    const body = await req.json();
    const exam = await prisma.mockExam.update({
      where: { id, userId: user.id },
      data: { status: 'completed', totalScore: body.totalScore, completedAt: new Date() },
    });
    return NextResponse.json({ success: true, data: { id: exam.id, status: exam.status, totalScore: exam.totalScore } });
  } catch {
    return NextResponse.json({ success: false, error: { code: 'VALIDATION_ERROR', message: '参数错误' } }, { status: 400 });
  }
}
