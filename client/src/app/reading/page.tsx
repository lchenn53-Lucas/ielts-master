'use client';

import { PageHeader } from '@/components/common/page-header';
import { PassageViewer } from '@/features/reading/components/passage-viewer';

export default function ReadingPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="阅读训练" description="分题型训练、长难句解析，高效提升阅读理解水平" />
      <PassageViewer />
    </div>
  );
}
