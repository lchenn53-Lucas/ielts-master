import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { getAuthUser } from '@/lib/server/auth';

export async function POST(req: NextRequest) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ success: false, error: { code: 'UNAUTHORIZED', message: '请先登录' } }, { status: 401 });
  }
  try {
    const { type } = await req.json();
    const exam = await prisma.mockExam.create({
      data: { userId: user.id, type: type || 'Full', status: 'in_progress' },
    });
    // Create sections based on type
    const sectionTypes = type === 'ListeningOnly' ? ['Listening'] : type === 'ReadingOnly' ? ['Reading'] : type === 'WritingOnly' ? ['Writing'] : ['Listening', 'Reading', 'Writing'];
    for (const st of sectionTypes) {
      await prisma.mockExamSection.create({
        data: { mockExamId: exam.id, type: st, answers: '[]' },
      });
    }
    return NextResponse.json({
      success: true,
      data: { id: exam.id, type: exam.type, status: exam.status, startedAt: exam.startedAt.toISOString() },
    }, { status: 201 });
  } catch {
    return NextResponse.json({ success: false, error: { code: 'VALIDATION_ERROR', message: '参数错误' } }, { status: 400 });
  }
}
