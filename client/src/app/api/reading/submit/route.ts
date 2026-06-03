import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/server/auth';
import { z } from 'zod';

const CORRECT_ANSWERS: Record<string, string> = {
  p1q1: 'Water', p1q2: 'False', p1q3: 'Over 40', p1q4: 'True',
  p2q1: 'Nearly 70%', p2q2: 'False', p2q3: 'Rising sea levels', p2q4: 'True',
  p3q1: '20-30 seconds', p3q2: 'True', p3q3: 'Spreading study sessions over time',
};

export async function POST(req: NextRequest) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ success: false, error: { code: 'UNAUTHORIZED', message: '请先登录' } }, { status: 401 });
  }
  try {
    const body = await req.json();
    const answers = body.answers as { questionId: string; answer: string }[];
    const correct = answers.filter((a) => CORRECT_ANSWERS[a.questionId] === a.answer).length;
    const total = answers.length;
    const band = total > 0 ? Math.round((Math.min(9, Math.max(0, (correct / total) * 9))) * 2) / 2 : 0;
    return NextResponse.json({
      success: true, data: { correct, total, band,
        feedback: band >= 7 ? '👍 做得不错！继续保持。' : band >= 5.5 ? '📚 有一定基础，建议多练习阅读技巧。' : '📝 建议从简单文章开始，逐步提高。' },
    });
  } catch {
    return NextResponse.json({ success: false, error: { code: 'VALIDATION_ERROR', message: '参数错误' } }, { status: 400 });
  }
}
