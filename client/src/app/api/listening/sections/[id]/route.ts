import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/server/auth';

const SECTIONS_MAP: Record<string, Record<string, unknown>> = {
  'l1': { id: 'l1', title: 'Section 1: Hotel Reservation', script: 'Good morning. Thank you for calling Grand Hotel. How can I help you?\n\nHi, I\'d like to make a reservation for this weekend, please.\n\nCertainly. How many nights will you be staying?\n\nTwo nights, Friday and Saturday.\n\nLet me check availability. We have a single room with a city view for 120 pounds per night, or a double room for 150 pounds.\n\nI\'ll take the single room, please.\n\nExcellent. May I have your name?\n\nYes, it\'s Sarah Thompson.\n\nThank you, Ms. Thompson. Your reservation is confirmed.', sectionType: 'Section 1', duration: 120, questions: [{ id: 'l1q1', type: 'FillBlank', questionText: 'The caller wants to book a room for ______ nights.', correctAnswer: 'two' }, { id: 'l1q2', type: 'MultipleChoice', questionText: 'How much is the single room per night?', options: ['£100', '£120', '£150', '£200'], correctAnswer: '£120' }, { id: 'l1q3', type: 'FillBlank', questionText: 'The caller\'s name is ______ Thompson.', correctAnswer: 'Sarah' }] },
};

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ success: false, error: { code: 'UNAUTHORIZED', message: '请先登录' } }, { status: 401 });
  const { id } = await params;
  return NextResponse.json({ success: true, data: { section: SECTIONS_MAP[id] || SECTIONS_MAP['l1'] } });
}
