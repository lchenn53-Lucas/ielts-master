'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

type ComingSoonProps = {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  phase: string;
};

export function ComingSoon({ title, description, icon: Icon, phase }: ComingSoonProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-primary/5 to-background p-6">
      <Card className="w-full max-w-md border-2 border-dashed border-border/50 bg-card/80 backdrop-blur-sm">
        <CardHeader className="text-center pb-4">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 ring-1 ring-primary/20">
            <Icon className="h-8 w-8 text-primary" />
          </div>
          <Badge variant="secondary" className="mx-auto mb-2">
            {phase}
          </Badge>
          <CardTitle className="text-2xl">{title}</CardTitle>
          <CardDescription className="text-base">{description}</CardDescription>
        </CardHeader>
        <CardContent className="text-center">
          <p className="text-sm text-muted-foreground mb-6">
            该功能模块正在开发中，敬请期待。我们将尽快为您带来完整的学习体验。
          </p>
          <Link href="/dashboard">
            <Button variant="outline" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              返回仪表板
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
