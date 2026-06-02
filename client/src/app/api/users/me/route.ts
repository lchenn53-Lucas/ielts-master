import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/server/prisma';
import { getAuthUser } from '@/lib/server/auth';

const updateProfileSchema = z.object({
  name: z.string().min(1).optional(),
  phone: z.string().optional(),
  targetScore: z.number().min(0).max(9).optional(),
  examDate: z.string().optional(),
});

export async function GET(_req: NextRequest) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json(
      { success: false, error: { code: 'UNAUTHORIZED', message: '请先登录' } },
      { status: 401 }
    );
  }

  return NextResponse.json({ success: true, data: user });
}

export async function PUT(req: NextRequest) {
  const authUser = await getAuthUser();
  if (!authUser) {
    return NextResponse.json(
      { success: false, error: { code: 'UNAUTHORIZED', message: '请先登录' } },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const data = updateProfileSchema.parse(body);

    const updateData: Record<string, unknown> = { ...data };
    if (data.examDate) {
      updateData.examDate = new Date(data.examDate);
    }

    const user = await prisma.user.update({
      where: { id: authUser.id },
      data: updateData,
      select: { id: true, email: true, phone: true, name: true, avatar: true, targetScore: true, examDate: true, createdAt: true },
    });

    return NextResponse.json({ success: true, data: user });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: error.errors[0].message } },
        { status: 400 }
      );
    }
    throw error;
  }
}
