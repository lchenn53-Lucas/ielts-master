import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { getAuthUser } from '@/lib/server/auth';
import { z } from 'zod';

const submitSchema = z.object({
  taskType: z.enum(['Task1', 'Task2']),
  title: z.string().min(1).max(500),
  content: z.string().min(1).max(10000),
});

function generateMockReview(content: string, taskType: string): Record<string, unknown> {
  const wordCount = content.split(/\s+/).filter(Boolean).length;
  const minWords = taskType === 'Task1' ? 150 : 250;
  const wordRatio = Math.min(1, wordCount / minWords);

  const baseScore = taskType === 'Task1' ? 5.5 : 5.0;
  const lengthBonus = wordRatio >= 1 ? 1.0 : wordRatio * 1.0;
  const complexity = Math.min(1.5, content.split(/[.!?]/).length * 0.1);

  const overallBand = Math.round((Math.min(9, baseScore + lengthBonus + complexity)) * 2) / 2;

  return {
    taskAchievement: Math.round(Math.min(9, overallBand + 0.5) * 2) / 2,
    coherence: Math.round(Math.min(9, overallBand) * 2) / 2,
    lexicalResource: Math.round(Math.min(9, overallBand + 0.5) * 2) / 2,
    grammarAccuracy: Math.round(Math.min(9, overallBand - 0.5) * 2) / 2,
    overallBand,
    feedback: wordRatio < 1
      ? `⚠️ 字数不足：你写了 ${wordCount} 个词，${taskType === 'Task1' ? 'Task 1 要求至少 150 词' : 'Task 2 要求至少 250 词'}。请扩展你的内容。\n\n📝 建议：增加具体例子和数据支持你的论点，确保每个段落都有清晰的主题句。`
      : `✅ 字数达标 (${wordCount} words)。\n\n📝 建议：\n1. 确保文章结构清晰（引言-正文-结论）\n2. 使用更多学术词汇和复杂句式\n3. 注意段落之间的逻辑衔接\n4. 检查语法和拼写错误`,
  };
}

export async function POST(req: NextRequest) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ success: false, error: { code: 'UNAUTHORIZED', message: '请先登录' } }, { status: 401 });
  }
  try {
    const body = await req.json();
    const { taskType, title, content } = submitSchema.parse(body);
    const wordCount = content.split(/\s+/).filter(Boolean).length;

    const essay = await prisma.essay.create({
      data: { userId: user.id, taskType, title, content, wordCount },
    });

    const reviewData = generateMockReview(content, taskType);
    const review = await prisma.aIReview.create({
      data: {
        essayId: essay.id,
        taskAchievement: reviewData.taskAchievement as number,
        coherence: reviewData.coherence as number,
        lexicalResource: reviewData.lexicalResource as number,
        grammarAccuracy: reviewData.grammarAccuracy as number,
        overallBand: reviewData.overallBand as number,
        feedback: reviewData.feedback as string,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        id: essay.id,
        taskType: essay.taskType,
        title: essay.title,
        content: essay.content,
        wordCount: essay.wordCount,
        submittedAt: essay.submittedAt.toISOString(),
        reviews: [{
          taskAchievement: review.taskAchievement,
          coherence: review.coherence,
          lexicalResource: review.lexicalResource,
          grammarAccuracy: review.grammarAccuracy,
          overallBand: review.overallBand,
          feedback: review.feedback,
        }],
      },
    }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: { code: 'VALIDATION_ERROR', message: '参数错误' } }, { status: 400 });
    }
    throw error;
  }
}

export async function GET(req: NextRequest) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ success: false, error: { code: 'UNAUTHORIZED', message: '请先登录' } }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '10');

  const [essays, total] = await Promise.all([
    prisma.essay.findMany({
      where: { userId: user.id },
      include: { reviews: { orderBy: { createdAt: 'desc' }, take: 1 } },
      orderBy: { submittedAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.essay.count({ where: { userId: user.id } }),
  ]);

  const data = essays.map((e) => ({
    id: e.id,
    taskType: e.taskType,
    title: e.title,
    content: e.content.slice(0, 200),
    wordCount: e.wordCount,
    submittedAt: e.submittedAt.toISOString(),
    reviews: e.reviews.map((r) => ({
      taskAchievement: r.taskAchievement,
      coherence: r.coherence,
      lexicalResource: r.lexicalResource,
      grammarAccuracy: r.grammarAccuracy,
      overallBand: r.overallBand,
      feedback: r.feedback,
    })),
  }));

  return NextResponse.json({ success: true, data: { essays: data, total, page, limit } });
}
