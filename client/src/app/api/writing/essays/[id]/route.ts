import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { getAuthUser } from '@/lib/server/auth';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ success: false, error: { code: 'UNAUTHORIZED', message: '请先登录' } }, { status: 401 });
  }
  const { id } = await params;
  const essay = await prisma.essay.findFirst({
    where: { id, userId: user.id },
    include: { reviews: { orderBy: { createdAt: 'desc' } } },
  });
  if (!essay) {
    return NextResponse.json({ success: false, error: { code: 'NOT_FOUND', message: '作文未找到' } }, { status: 404 });
  }
  return NextResponse.json({
    success: true,
    data: {
      id: essay.id,
      taskType: essay.taskType,
      title: essay.title,
      content: essay.content,
      wordCount: essay.wordCount,
      submittedAt: essay.submittedAt.toISOString(),
      reviews: essay.reviews.map((r) => ({
        taskAchievement: r.taskAchievement,
        coherence: r.coherence,
        lexicalResource: r.lexicalResource,
        grammarAccuracy: r.grammarAccuracy,
        overallBand: r.overallBand,
        feedback: r.feedback,
      })),
    },
  });
}
