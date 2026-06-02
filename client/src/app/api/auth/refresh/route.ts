import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/server/prisma';
import { generateTokens, setTokenCookies, type TokenPayload } from '@/lib/server/auth';

const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret-change-in-production';

export async function POST(_req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('refreshToken')?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, error: { code: 'NO_REFRESH_TOKEN', message: '请重新登录' } },
        { status: 401 }
      );
    }

    const decoded = jwt.verify(token, JWT_REFRESH_SECRET) as TokenPayload;

    const storedToken = await prisma.refreshToken.findUnique({ where: { token } });
    if (!storedToken || storedToken.expiresAt < new Date()) {
      return NextResponse.json(
        { success: false, error: { code: 'TOKEN_EXPIRED', message: '登录已过期，请重新登录' } },
        { status: 401 }
      );
    }

    await prisma.refreshToken.delete({ where: { id: storedToken.id } });

    const tokens = generateTokens(decoded.userId);
    await prisma.refreshToken.create({
      data: {
        token: tokens.refreshToken,
        userId: decoded.userId,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    setTokenCookies(cookieStore, tokens.accessToken, tokens.refreshToken);

    return NextResponse.json({ success: true, message: 'Token 已刷新' });
  } catch {
    return NextResponse.json(
      { success: false, error: { code: 'INVALID_TOKEN', message: '请重新登录' } },
      { status: 401 }
    );
  }
}
