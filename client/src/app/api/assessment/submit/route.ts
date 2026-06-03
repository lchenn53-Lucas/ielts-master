import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { getAuthUser } from '@/lib/server/auth';
import { z } from 'zod';

const submitSchema = z.object({
  type: z.string(),
  answers: z.array(z.object({ questionId: z.string(), answer: z.string() })),
});

export async function POST(req: NextRequest) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ success: false, error: { code: 'UNAUTHORIZED', message: '请先登录' } }, { status: 401 });
  }
  try {
    const body = await req.json();
    const { type, answers } = submitSchema.parse(body);

    // Simple scoring: each correct answer = 1 point
    const READING_ANSWERS: Record<string, string> = {
      r1: 'Britain', r2: 'False', r3: 'factories and urban centers', r4: 'Greenhouse gas emissions from human activities', r5: 'True',
      r6: 'False', r7: 'concept of sustainable development', r8: 'Three', r9: 'False', r10: 'Renewable energy and circular economy innovations',
    };
    const correct = answers.filter((a) => READING_ANSWERS[a.questionId] === a.answer).length;
    const total = answers.length;
    const score = Math.round((correct / total) * 100);
    // Convert to IELTS band (rough conversion)
    const band = total > 0 ? Math.round((Math.min(9, Math.max(0, (correct / total) * 9))) * 2) / 2 : 0;

    const assessment = await prisma.assessment.create({
      data: {
        userId: user.id,
        type,
        score: band,
        answers: JSON.stringify(answers),
        completedAt: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        id: assessment.id,
        type: assessment.type,
        score: assessment.score,
        correct,
        total,
        band,
        feedback: band >= 8 ? '🏆 优秀！你的阅读理解能力很强。' :
                  band >= 7 ? '👍 良好！继续保持练习。' :
                  band >= 6 ? '📚 合格。建议加强阅读理解训练。' :
                  '📝 需要更多练习。建议从简单文章开始，逐步提高难度。',
        completedAt: assessment.completedAt?.toISOString(),
      },
    }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: { code: 'VALIDATION_ERROR', message: '参数错误' } }, { status: 400 });
    }
    throw error;
  }
}
