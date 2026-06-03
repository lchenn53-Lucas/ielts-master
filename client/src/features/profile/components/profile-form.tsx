'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/stores/auth-store';
import { userApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { User, Target, Calendar, Phone, Mail, Save } from 'lucide-react';
import { useEffect, useState } from 'react';

const profileSchema = z.object({
  name: z.string().min(1, '姓名不能为空').max(50, '姓名不能超过50个字符'),
  phone: z.string().optional(),
  targetScore: z.coerce.number().min(0, '最低0分').max(9, '最高9分').optional(),
  examDate: z.string().optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export function ProfileForm() {
  const { user, setUser } = useAuthStore();
  const [isSaving, setIsSaving] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
      targetScore: user?.targetScore || undefined,
      examDate: user?.examDate ? new Date(user.examDate).toISOString().split('T')[0] : '',
    },
  });

  useEffect(() => {
    if (user) {
      reset({
        name: user.name || '',
        phone: user.phone || '',
        targetScore: user.targetScore || undefined,
        examDate: user.examDate ? new Date(user.examDate).toISOString().split('T')[0] : '',
      });
    }
  }, [user, reset]);

  const onSubmit = async (data: ProfileFormValues) => {
    setIsSaving(true);
    try {
      const res = await userApi.updateMe({
        name: data.name,
        phone: data.phone || undefined,
        targetScore: data.targetScore || undefined,
        examDate: data.examDate || undefined,
      });
      if (res.success && res.data) {
        setUser({
          ...user!,
          name: res.data.name,
          phone: res.data.phone,
          targetScore: res.data.targetScore,
          examDate: res.data.examDate,
        });
        toast.success('个人资料已更新');
        reset(data); // clear dirty state
      } else {
        toast.error(res.error?.message || '更新失败');
      }
    } catch {
      toast.error('保存失败，请重试');
    } finally {
      setIsSaving(false);
    }
  };

  if (!user) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-48" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* User Info Card */}
      <Card className="lg:col-span-1">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
            <User className="h-10 w-10 text-primary" />
          </div>
          <CardTitle>{user.name}</CardTitle>
          <CardDescription className="flex items-center justify-center gap-1">
            <Mail className="h-3.5 w-3.5" />
            {user.email}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 pt-4 border-t">
            <div className="flex items-center gap-2 text-sm">
              <Target className="h-4 w-4 text-primary" />
              <span className="text-muted-foreground">目标分数：</span>
              <span className="font-semibold">{user.targetScore ? `Band ${user.targetScore}` : '未设置'}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="h-4 w-4 text-primary" />
              <span className="text-muted-foreground">考试日期：</span>
              <span className="font-semibold">
                {user.examDate ? new Date(user.examDate).toLocaleDateString('zh-CN') : '未设置'}
              </span>
            </div>
            {user.examDate && (
              <div className="flex items-center gap-2 text-sm">
                <span className="text-muted-foreground">距离考试：</span>
                <span className="font-semibold text-primary">
                  {Math.max(0, Math.ceil((new Date(user.examDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))} 天
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Edit Form Card */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            编辑资料
          </CardTitle>
          <CardDescription>更新你的个人信息和学习目标</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="name">姓名</Label>
              <Input id="name" placeholder="请输入你的姓名" {...register('name')} />
              {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
            </div>

            {/* Phone */}
            <div className="space-y-2">
              <Label htmlFor="phone" className="flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5" />
                手机号码（选填）
              </Label>
              <Input id="phone" placeholder="请输入手机号" {...register('phone')} />
            </div>

            {/* Target Score */}
            <div className="space-y-2">
              <Label htmlFor="targetScore" className="flex items-center gap-1.5">
                <Target className="h-3.5 w-3.5" />
                目标分数
              </Label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="0"
                  max="9"
                  step="0.5"
                  className="flex-1 accent-primary"
                  {...register('targetScore', { valueAsNumber: true })}
                />
                <span className="min-w-[4rem] text-center text-lg font-bold text-primary">
                  {user.targetScore ? `Band ${user.targetScore}` : '未设置'}
                </span>
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>0</span><span>4.5</span><span>6.0</span><span>7.5</span><span>9.0</span>
              </div>
              {errors.targetScore && <p className="text-sm text-destructive">{errors.targetScore.message}</p>}
            </div>

            {/* Exam Date */}
            <div className="space-y-2">
              <Label htmlFor="examDate" className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                考试日期
              </Label>
              <Input id="examDate" type="date" {...register('examDate')} />
            </div>

            <Button type="submit" disabled={!isDirty || isSaving} className="gap-2">
              <Save className="h-4 w-4" />
              {isSaving ? '保存中...' : '保存修改'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
