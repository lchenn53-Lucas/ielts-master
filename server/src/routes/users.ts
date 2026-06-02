import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, AuthRequest } from '../middleware/auth';
import { z } from 'zod';

const prisma = new PrismaClient();
export const userRouter = Router();

const updateProfileSchema = z.object({
  name: z.string().min(1).optional(),
  phone: z.string().optional(),
  targetScore: z.number().min(0).max(9).optional(),
  examDate: z.string().optional(),
});

// GET /api/users/me
userRouter.get('/me', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  const user = await prisma.user.findUnique({
    where: { id: req.userId },
    select: {
      id: true,
      email: true,
      phone: true,
      name: true,
      avatar: true,
      targetScore: true,
      examDate: true,
      createdAt: true,
    },
  });

  if (!user) {
    res.status(404).json({
      success: false,
      error: { code: 'USER_NOT_FOUND', message: '用户不存在' },
    });
    return;
  }

  res.json({ success: true, data: user });
});

// PUT /api/users/me
userRouter.put('/me', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const data = updateProfileSchema.parse(req.body);

    const updateData: Record<string, unknown> = { ...data };
    if (data.examDate) {
      updateData.examDate = new Date(data.examDate);
    }

    const user = await prisma.user.update({
      where: { id: req.userId },
      data: updateData,
      select: {
        id: true,
        email: true,
        phone: true,
        name: true,
        avatar: true,
        targetScore: true,
        examDate: true,
        createdAt: true,
      },
    });

    res.json({ success: true, data: user });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: error.errors[0].message },
      });
      return;
    }
    throw error;
  }
});

// GET /api/users/dashboard
userRouter.get('/dashboard', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  const user = await prisma.user.findUnique({
    where: { id: req.userId },
    select: { id: true, name: true, targetScore: true, examDate: true },
  });

  if (!user) {
    res.status(404).json({
      success: false,
      error: { code: 'USER_NOT_FOUND', message: '用户不存在' },
    });
    return;
  }

  // 获取学习统计
  const [assessmentCount, essayCount, mockExamCount, wordCount] = await Promise.all([
    prisma.assessment.count({ where: { userId: req.userId } }),
    prisma.essay.count({ where: { userId: req.userId } }),
    prisma.mockExam.count({ where: { userId: req.userId } }),
    prisma.userWord.count({ where: { userId: req.userId } }),
  ]);

  // 计算距离考试的天数
  const daysUntilExam = user.examDate
    ? Math.max(0, Math.ceil((user.examDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
    : null;

  res.json({
    success: true,
    data: {
      user,
      stats: {
        totalAssessments: assessmentCount,
        totalEssays: essayCount,
        totalMockExams: mockExamCount,
        wordsLearned: wordCount,
      },
      examInfo: {
        targetScore: user.targetScore,
        daysUntilExam,
      },
    },
  });
});
