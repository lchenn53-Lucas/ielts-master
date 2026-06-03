'use client';

import { PageHeader } from '@/components/common/page-header';
import { ProfileForm } from '@/features/profile/components/profile-form';

export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="个人设置"
        description="管理个人信息、学习偏好、目标分数，打造专属你的学习体验"
      />
      <ProfileForm />
    </div>
  );
}
