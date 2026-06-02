'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  BookOpen,
  Headphones,
  BookText,
  PenTool,
  Mic,
  FileCheck,
  BarChart3,
  Settings,
  LogOut,
} from 'lucide-react';

const navigation = [
  { name: '学习仪表盘', href: '/dashboard', icon: LayoutDashboard },
  { name: '能力测评', href: '/assessment', icon: BarChart3 },
  { name: '词汇语法', href: '/vocabulary', icon: BookOpen },
  { name: '听力训练', href: '/listening', icon: Headphones },
  { name: '阅读训练', href: '/reading', icon: BookText },
  { name: '写作训练', href: '/writing', icon: PenTool },
  { name: '口语训练', href: '/speaking', icon: Mic },
  { name: '全真模考', href: '/mock-exam', icon: FileCheck },
  { name: '个人设置', href: '/profile', icon: Settings },
];

interface SidebarProps {
  onLogout?: () => void;
}

export function Sidebar({ onLogout }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:border-r lg:border-border lg:bg-sidebar lg:px-4 lg:py-6">
      {/* Logo */}
      <Link href="/dashboard" className="flex items-center gap-3 px-3 mb-8">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary">
          <span className="text-lg font-bold text-primary-foreground">I</span>
        </div>
        <div>
          <h1 className="text-lg font-bold text-foreground">IELTS Master</h1>
          <p className="text-xs text-muted-foreground">雅思智能学习平台</p>
        </div>
      </Link>

      {/* Navigation */}
      <nav className="flex-1 space-y-1">
        {navigation.map((item) => {
          const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* User Section */}
      <div className="pt-4 border-t border-border">
        <button
          onClick={onLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors w-full"
        >
          <LogOut className="w-5 h-5" />
          退出登录
        </button>
      </div>
    </aside>
  );
}
