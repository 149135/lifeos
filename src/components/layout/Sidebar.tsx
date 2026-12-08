import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CURRENT_VERSION } from '../../config/changelog';
import { useUIStore } from '../../store';
import {
  BookOpen,
  Briefcase,
  CheckCheck,
  FileText,
  Flag,
  Heart,
  LayoutDashboard,
  NotebookPen,
  Settings,
  Sparkles,
  TrendingUp,
  Wallet,
} from 'lucide-react';

export interface SidebarProps {
  readonly userName?: string;
  readonly workspaceLabel?: string;
}

interface NavItemConfig {
  readonly path: string;
  readonly label: string;
  readonly icon: React.ComponentType<{ className?: string }>;
  readonly badge?: string;
  readonly hasDot?: boolean;
}

const MAIN_NAV: ReadonlyArray<NavItemConfig> = [
  { path: '/', label: '总览', icon: LayoutDashboard },
  { path: '/life', label: '生活', icon: Heart },
  { path: '/work', label: '工作', icon: Briefcase },
  { path: '/study', label: '学习', icon: BookOpen },
  { path: '/skill', label: '能力', icon: TrendingUp },
  { path: '/finance', label: '理财', icon: Wallet },
  { path: '/ai-report', label: 'AI 周报', icon: Sparkles, badge: 'NEW' },
];

const RECORD_NAV: ReadonlyArray<NavItemConfig> = [
  { path: '/journal', label: '日记随笔', icon: NotebookPen },
  { path: '/goals', label: '目标计划', icon: Flag },
  { path: '/habits', label: '习惯打卡', icon: CheckCheck },
];

const FOOTER_NAV: ReadonlyArray<NavItemConfig> = [
  { path: '/settings', label: '设置', icon: Settings },
  { path: '/changelog', label: '更新日志', icon: FileText, hasDot: true },
];

export const Sidebar: React.FC<SidebarProps> = ({
  userName = 'Alex Morgan',
  workspaceLabel = 'Personal Workspace',
}) => {
  const { pathname } = useLocation();
  const lastSeenVersion = useUIStore((s) => s.lastSeenVersion);
  const hasUnreadRelease = lastSeenVersion !== CURRENT_VERSION;

  const renderNavItem = (item: NavItemConfig) => {
    const isActive =
      item.path === '/' ? pathname === '/' : pathname.startsWith(item.path);
    const Icon = item.icon;

    return (
      <Link
        key={item.path}
        to={item.path}
        className={`flex items-center justify-between px-3 py-2 rounded-control text-[14px] transition-colors ${
          isActive
            ? 'bg-brand-soft text-brand-deep font-medium'
            : 'text-muted hover:bg-subtle hover:text-ink font-normal'
        }`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <Icon className="w-[18px] h-[18px] stroke-[1.5] shrink-0" />
          <span className="truncate">{item.label}</span>
        </span>

        {item.badge && (
          <span className="bg-brand-tint text-brand-tint-text text-[10px] font-semibold px-1.5 py-0.5 rounded-full leading-none">
            {item.badge}
          </span>
        )}
        {item.hasDot && hasUnreadRelease && !isActive && (
          <span className="w-2 h-2 rounded-full bg-status-danger shrink-0" />
        )}
      </Link>
    );
  };

  return (
    /* Full-height outer rail stretches seamlessly to match main content height,
       while inner sticky container keeps navigation pinned to viewport during scroll! */
    <aside className="hidden md:block w-sidebar shrink-0 bg-sidebar border-r border-line">
      <div className="sticky top-topbar h-[calc(100vh-4rem)] flex flex-col justify-between p-4 overflow-y-auto">
        <div className="flex flex-col gap-6">
          {/* Workspace Profile Header */}
          <div className="flex items-center gap-3 px-2 py-2 rounded-control bg-surface/60 border border-line">
            <div className="w-9 h-9 rounded-control bg-brand-tint text-brand-tint-text flex items-center justify-center text-[13px] font-semibold shrink-0">
              AM
            </div>
            <div className="flex flex-col min-w-0 leading-tight">
              <span className="text-[13px] font-semibold text-ink truncate">
                {userName}
              </span>
              <span className="text-[11px] text-muted truncate">
                {workspaceLabel}
              </span>
            </div>
          </div>

          {/* Primary Modules */}
          <nav aria-label="主导航" className="flex flex-col gap-1">
            {MAIN_NAV.map(renderNavItem)}
          </nav>

          {/* Records Group */}
          <div className="flex flex-col gap-1">
            <span className="px-3 mb-1 text-[11px] font-semibold text-muted tracking-wider">
              记录
            </span>
            <nav aria-label="记录分类" className="flex flex-col gap-1">
              {RECORD_NAV.map(renderNavItem)}
            </nav>
          </div>
        </div>

        {/* Bottom Utility Links */}
        <div className="pt-4 border-t border-line flex flex-col gap-1">
          {FOOTER_NAV.map(renderNavItem)}
        </div>
      </div>
    </aside>
  );
};
