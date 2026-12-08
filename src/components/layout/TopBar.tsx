import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  BookOpen,
  CheckSquare,
  ChevronDown,
  Moon,
  PenLine,
  Plus,
  Search,
  Sun,
  Wallet,
} from 'lucide-react';
import { CURRENT_VERSION } from '../../config/changelog';
import { useUIStore } from '../../store';
import type { QuickRecordTab } from '../../types/lifeos';

export interface TopBarProps {
  readonly userName?: string;
}

function getGreetingAndDate(): { greeting: string; dateLine: string } {
  const now = new Date();
  const hour = now.getHours();
  let greeting = '晚上好';
  if (hour < 6) greeting = '夜深了';
  else if (hour < 12) greeting = '早上好';
  else if (hour < 14) greeting = '中午好';
  else if (hour < 18) greeting = '下午好';

  const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
  const dateLine = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 ${weekdays[now.getDay()]}`;
  return { greeting, dateLine };
}

const QUICK_MENU_ITEMS: ReadonlyArray<{
  tab: QuickRecordTab;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  colorClass: string;
}> = [
  {
    tab: 'finance',
    label: '记一笔账',
    desc: '快速记录收入或支出流水',
    icon: Wallet,
    colorClass: 'text-module-finance',
  },
  {
    tab: 'journal',
    label: '写日记',
    desc: '记录今日心情、天气与随笔',
    icon: PenLine,
    colorClass: 'text-module-life',
  },
  {
    tab: 'task',
    label: '添加任务',
    desc: '新增工作待办并设置优先级',
    icon: CheckSquare,
    colorClass: 'text-module-work',
  },
  {
    tab: 'study',
    label: '学习打卡',
    desc: '记录学习时长并推进课程进度',
    icon: BookOpen,
    colorClass: 'text-module-study',
  },
];

export const TopBar: React.FC<TopBarProps> = ({ userName = 'Alex' }) => {
  const theme = useUIStore((s) => s.theme);
  const toggleTheme = useUIStore((s) => s.toggleTheme);
  const openQuickRecord = useUIStore((s) => s.openQuickRecord);
  const setSearchModalOpen = useUIStore((s) => s.setSearchModalOpen);

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { greeting, dateLine } = getGreetingAndDate();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectQuick = (tab: QuickRecordTab) => {
    setDropdownOpen(false);
    openQuickRecord(tab);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40 h-topbar bg-topbar border-b border-line px-6 flex items-center justify-between gap-4">
      {/* Left: Brand Logo + v2.0 Pill + Greeting */}
      <div className="flex items-center gap-4 min-w-0">
        <Link
          to="/"
          className="flex items-center gap-2 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-control"
        >
          <span className="text-[20px] font-bold tracking-tight text-ink">LifeOS</span>
          <span className="bg-brand text-white text-[11px] font-medium px-2 py-0.5 rounded-full tabular-num">
            {CURRENT_VERSION}
          </span>
        </Link>

        <div className="h-4 w-px bg-line hidden md:block" />

        <div className="hidden md:flex flex-col leading-tight min-w-0">
          <span className="text-[13px] font-medium text-ink truncate">
            {greeting}，{userName}
          </span>
          <span className="text-[11px] text-muted tabular-num truncate">{dateLine}</span>
        </div>
      </div>

      {/* Center: Global Search Trigger */}
      <div className="flex-1 max-w-md hidden lg:block">
        <button
          type="button"
          onClick={() => setSearchModalOpen(true)}
          className="w-full h-9 bg-subtle border border-line hover:border-brand/50 rounded-control px-3 flex items-center justify-between text-muted transition-colors"
        >
          <span className="flex items-center gap-2 text-[13px]">
            <Search className="w-4 h-4 stroke-[1.5]" />
            <span>搜索记录、任务、笔记…</span>
          </span>
          <kbd className="text-[11px] font-num bg-surface border border-line rounded-tag px-1.5 py-0.5 text-muted">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Right: Quick Record Dropdown + Bell + Theme Toggle + Avatar */}
      <div className="flex items-center gap-2.5 shrink-0">
        <div className="relative" ref={dropdownRef}>
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => openQuickRecord('task')}
              className="h-9 bg-brand hover:opacity-95 text-white pl-3.5 pr-2.5 rounded-l-control text-[13px] font-medium flex items-center gap-1.5 transition-opacity"
            >
              <Plus className="w-4 h-4 stroke-[2]" />
              <span>快速记录</span>
            </button>
            <button
              type="button"
              aria-label="选择快速记录类型"
              aria-expanded={dropdownOpen}
              onClick={() => setDropdownOpen((v) => !v)}
              className="h-9 bg-brand hover:opacity-95 text-white px-2 rounded-r-control border-l border-white/20 flex items-center justify-center transition-opacity"
            >
              <ChevronDown className="w-3.5 h-3.5 stroke-[2]" />
            </button>
          </div>

          {dropdownOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-56 bg-surface border border-line rounded-card shadow-popover py-1.5 z-50"
            >
              {QUICK_MENU_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.tab}
                    type="button"
                    role="menuitem"
                    onClick={() => handleSelectQuick(item.tab)}
                    className="w-full px-3 py-2 text-left flex items-start gap-2.5 hover:bg-subtle transition-colors"
                  >
                    <Icon className={`w-4 h-4 mt-0.5 shrink-0 stroke-[1.5] ${item.colorClass}`} />
                    <span className="flex flex-col">
                      <span className="text-[13px] font-medium text-ink">{item.label}</span>
                      <span className="text-[11px] text-muted">{item.desc}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <Link
          to="/changelog"
          aria-label="查看更新通知"
          className="w-9 h-9 rounded-control flex items-center justify-center text-muted hover:text-ink hover:bg-subtle relative transition-colors"
        >
          <Bell className="w-[18px] h-[18px] stroke-[1.5]" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-status-danger rounded-full" />
        </Link>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'light' ? '切换到深色模式' : '切换到浅色模式'}
          title={theme === 'light' ? '切换到深色模式' : '切换到浅色模式'}
          className="w-9 h-9 rounded-control flex items-center justify-center text-muted hover:text-ink hover:bg-subtle transition-colors"
        >
          {theme === 'light' ? (
            <Moon className="w-[18px] h-[18px] stroke-[1.5]" />
          ) : (
            <Sun className="w-[18px] h-[18px] stroke-[1.5]" />
          )}
        </button>

        <Link
          to="/settings"
          title="Alex Morgan · 个人空间"
          className="w-8 h-8 rounded-full bg-brand-tint text-brand-tint-text border border-line flex items-center justify-center text-[12px] font-semibold shrink-0 ml-0.5"
        >
          AM
        </Link>
      </div>
    </header>
  );
};
