'use client';

import { PageHeader } from '@/components/common/page-header';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { EssayEditor } from '@/features/writing/components/essay-editor';
import { EssayHistory } from '@/features/writing/components/essay-history';
import { PenTool, History } from 'lucide-react';

export default function WritingPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="写作训练"
        description="Task 1 & Task 2 专项训练，AI 智能批改反馈，范文精讲库"
      />
      <Tabs defaultValue="write">
        <TabsList>
          <TabsTrigger value="write" className="gap-1.5">
            <PenTool className="h-4 w-4" />
            写作文
          </TabsTrigger>
          <TabsTrigger value="history" className="gap-1.5">
            <History className="h-4 w-4" />
            历史记录
          </TabsTrigger>
        </TabsList>
        <TabsContent value="write" className="mt-6">
          <EssayEditor />
        </TabsContent>
        <TabsContent value="history" className="mt-6">
          <EssayHistory />
        </TabsContent>
      </Tabs>
    </div>
  );
}
