import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/server/auth';

const TASK1_PROMPTS = [
  { id: 't1-1', type: 'Task1', title: 'The line graph below shows the number of international students enrolled in three different countries from 2005 to 2020.', description: 'Summarize the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.' },
  { id: 't1-2', type: 'Task1', title: 'The bar chart shows the percentage of adults in different age groups who used the internet daily in the UK in 2023.', description: 'Summarize the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.' },
  { id: 't1-3', type: 'Task1', title: 'The two pie charts compare the average household expenditure in Japan and Malaysia in 2020.', description: 'Summarize the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.' },
];

const TASK2_PROMPTS = [
  { id: 't2-1', type: 'Task2', title: 'Some people believe that governments should spend more money on public transportation rather than building new roads. To what extent do you agree or disagree?', description: 'Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.' },
  { id: 't2-2', type: 'Task2', title: 'In many countries, traditional foods are being replaced by international fast food. This has a negative impact on both families and societies. Do you agree or disagree?', description: 'Give reasons for your answer and include any relevant examples. Write at least 250 words.' },
  { id: 't2-3', type: 'Task2', title: 'Some people think that children should begin their formal education at a very early age, while others believe they should start after the age of seven. Discuss both views and give your own opinion.', description: 'Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.' },
];

export async function GET(req: NextRequest) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ success: false, error: { code: 'UNAUTHORIZED', message: '请先登录' } }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const type = searchParams.get('type');
  const prompts = type === 'Task2' ? TASK2_PROMPTS : type === 'Task1' ? TASK1_PROMPTS : [...TASK1_PROMPTS, ...TASK2_PROMPTS];
  return NextResponse.json({ success: true, data: { prompts } });
}
