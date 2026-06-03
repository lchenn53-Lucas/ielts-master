import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/server/auth';

// Reuse passage data (in production this would come from DB)
const PASSAGES_MAP: Record<string, Record<string, unknown>> = {
  'p1': { id: 'p1', title: 'The History of Tea', content: 'Tea is one of the most widely consumed beverages in the world, second only to water. Its history can be traced back to ancient China, where legend has it that Emperor Shen Nong discovered tea in 2737 BCE when tea leaves accidentally fell into his boiling water. From China, tea cultivation spread to Japan in the 6th century, where it became an integral part of Japanese culture through the tea ceremony.\n\nBy the 17th century, tea had reached Europe through Dutch and Portuguese traders, quickly becoming popular among the aristocracy. The British, in particular, developed a strong affinity for tea, leading to the establishment of large tea plantations in India and Sri Lanka during the colonial period.\n\nToday, tea is grown in over 40 countries, with China, India, Kenya, and Sri Lanka being the largest producers. Modern research has confirmed many health benefits of tea, including its antioxidant properties and potential to reduce the risk of heart disease.', wordCount: 164, difficulty: 'Easy', category: 'Academic', questions: [{ id: 'p1q1', type: 'MultipleChoice', questionText: 'According to the passage, what is the most consumed beverage in the world?', options: ['Tea', 'Coffee', 'Water', 'Milk'], correctAnswer: 'Water', explanation: 'The passage states tea is "second only to water".' }, { id: 'p1q2', type: 'TFNG', questionText: 'Tea was first discovered in Japan.', options: ['True', 'False', 'Not Given'], correctAnswer: 'False', explanation: 'The passage states tea was discovered in ancient China.' }, { id: 'p1q3', type: 'MultipleChoice', questionText: 'How many countries currently grow tea?', options: ['About 20', 'About 30', 'Over 40', 'Over 50'], correctAnswer: 'Over 40', explanation: 'The passage states "tea is grown in over 40 countries".' }, { id: 'p1q4', type: 'TFNG', questionText: 'Tea has antioxidant properties that benefit health.', options: ['True', 'False', 'Not Given'], correctAnswer: 'True', explanation: 'The passage mentions "antioxidant properties" as a health benefit.' }] },
};

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ success: false, error: { code: 'UNAUTHORIZED', message: '请先登录' } }, { status: 401 });
  }
  const { id } = await params;
  const passage = PASSAGES_MAP[id] || PASSAGES_MAP['p1'];
  return NextResponse.json({ success: true, data: { passage } });
}
