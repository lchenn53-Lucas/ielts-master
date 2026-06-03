'use client';

import { PageHeader } from '@/components/common/page-header';
import { useAssessmentStore } from '@/features/assessment/store';
import { AssessmentStart } from '@/features/assessment/components/assessment-start';
import { QuestionCard } from '@/features/assessment/components/question-card';
import { ResultChart } from '@/features/assessment/components/result-chart';

export default function AssessmentPage() {
  const { questions, result, startAssessment } = useAssessmentStore();
  return (
    <div className="space-y-6">
      <PageHeader title="AI 能力测评" description="入站摸底测试，AI 分析你的真实水平，生成个性化能力画像与学习路径推荐" />
      {result ? <ResultChart /> : questions.length > 0 ? <QuestionCard /> : <AssessmentStart onStart={startAssessment} />}
    </div>
  );
}
