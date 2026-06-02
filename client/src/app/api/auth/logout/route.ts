import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/server/prisma';

export async function POST(_req: NextRequest) {
  const cookieStore = await cookies();
  const token = cookieStore.get('refreshToken')?.value;

  if (token) {
    await prisma.refreshToken.deleteMany({ where: { token } });
  }

  cookieStore.set('accessToken', '', { httpOnly: true, maxAge: 0, path: '/' });
  cookieStore.set('refreshToken', '', { httpOnly: true, maxAge: 0, path: '/api/auth' });

  return NextResponse.json({ success: true, message: '已退出登录' });
}
