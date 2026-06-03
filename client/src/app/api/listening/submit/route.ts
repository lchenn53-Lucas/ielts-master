import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/server/auth';

const CORRECT: Record<string, string> = { l1q1: 'two', l1q2: '£120', l1q3: 'Sarah', l2q1: 'midnight', l2q2: '10', l2q3: '50' };

export async function POST(req: NextRequest) {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ success: false, error: { code: 'UNAUTHORIZED', message: '请先登录' } }, { status: 401 });
  try {
    const body = await req.json();
    const answers = body.answers as { questionId: string; answer: string }[];
    const correct = answers.filter((a) => CORRECT[a.questionId]?.toLowerCase() === a.answer?.toLowerCase()).length;
    const total = answers.length;
    const band = total > 0 ? Math.round((Math.min(9, (correct / total) * 9)) * 2) / 2 : 0;
    return NextResponse.json({ success: true, data: { correct, total, band, feedback: band >= 7 ? '👍 听力理解能力不错！' : '📝 建议多听英语材料，提高听力水平。' } });
  } catch {
    return NextResponse.json({ success: false, error: { code: 'VALIDATION_ERROR', message: '参数错误' } }, { status: 400 });
  }
}
