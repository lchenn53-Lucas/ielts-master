import { NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/server/auth';

const SECTIONS = [
  { id: 'l1', title: 'Section 1: Hotel Reservation', script: 'Good morning. Thank you for calling Grand Hotel. How can I help you?\n\nHi, I\'d like to make a reservation for this weekend, please.\n\nCertainly. How many nights will you be staying?\n\nTwo nights, Friday and Saturday.\n\nLet me check availability. We have a single room with a city view for 120 pounds per night, or a double room for 150 pounds.\n\nI\'ll take the single room, please.\n\nExcellent. May I have your name?\n\nYes, it\'s Sarah Thompson.\n\nThank you, Ms. Thompson. Your reservation is confirmed.', sectionType: 'Section 1', duration: 120, questions: [{ id: 'l1q1', type: 'FillBlank', questionText: 'The caller wants to book a room for ______ nights.', correctAnswer: 'two', explanation: 'The caller says "Two nights".' }, { id: 'l1q2', type: 'MultipleChoice', questionText: 'How much is the single room per night?', options: ['£100', '£120', '£150', '£200'], correctAnswer: '£120', explanation: 'The receptionist says "120 pounds per night".' }, { id: 'l1q3', type: 'FillBlank', questionText: 'The caller\'s name is ______ Thompson.', correctAnswer: 'Sarah', explanation: 'The caller states her name as Sarah Thompson.' }] },
  { id: 'l2', title: 'Section 2: Library Orientation', script: 'Welcome to the City University Library. I\'m going to give you a brief orientation. The library is open from 8 a.m. to midnight on weekdays, and from 9 a.m. to 8 p.m. on weekends.\n\nOn the ground floor, you will find the information desk, the computer lab, and the group study rooms. The first floor houses the main collection of books and journals, organized by subject area. You can borrow up to ten books at a time for a period of three weeks. Late returns incur a fine of 50 pence per day.\n\nThe second floor is the quiet study area - please remember that no talking or mobile phone use is permitted there. There is also a café on the ground floor where you can take a break.', sectionType: 'Section 2', duration: 90, questions: [{ id: 'l2q1', type: 'FillBlank', questionText: 'The library closes at ______ on weekdays.', correctAnswer: 'midnight', explanation: 'The speaker says "8 a.m. to midnight on weekdays".' }, { id: 'l2q2', type: 'MultipleChoice', questionText: 'How many books can be borrowed at one time?', options: ['5', '10', '15', '20'], correctAnswer: '10', explanation: 'The speaker says "up to ten books at a time".' }, { id: 'l2q3', type: 'FillBlank', questionText: 'The fine for late returns is ______ pence per day.', correctAnswer: '50', explanation: 'The speaker says "50 pence per day".' }] },
];

export async function GET() {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ success: false, error: { code: 'UNAUTHORIZED', message: '请先登录' } }, { status: 401 });
  }
  const data = SECTIONS.map(({ questions, ...s }) => ({ ...s, questionCount: questions.length }));
  return NextResponse.json({ success: true, data: { sections: data } });
}
