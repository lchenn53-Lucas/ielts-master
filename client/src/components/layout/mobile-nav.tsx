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
} from 'lucide-react';

const tabs = [
  { name: '仪表盘', href: '/dashboard', icon: LayoutDashboard },
  { name: '测评', href: '/assessment', icon: BarChart3 },
  { name: '词汇', href: '/vocabulary', icon: BookOpen },
  { name: '听力', href: '/listening', icon: Headphones },
  { name: '阅读', href: '/reading', icon: BookText },
  { name: '写作', href: '/writing', icon: PenTool },
  { name: '口语', href: '/speaking', icon: Mic },
  { name: '模考', href: '/mock-exam', icon: FileCheck },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border safe-area-bottom">
      <div className="flex items-center justify-around h-16 px-2">
        {tabs.map((tab) => {
          const isActive = pathname === tab.href || pathname?.startsWith(tab.href + '/');
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                'flex flex-col items-center justify-center gap-0.5 min-w-0 px-1 py-1 rounded-lg transition-colors',
                isActive
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <tab.icon className="w-5 h-5" />
              <span className="text-[10px] font-medium truncate">{tab.name}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
