import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  BookOpen,
  CheckSquare,
  ChevronDown,
  Menu,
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
import { getShanghaiGreetingAndDate } from '../../utils/dateTime';

export interface TopBarProps {
  readonly userName?: string;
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
  const quickRecordOpen = useUIStore((s) => s.quickRecordOpen);
  const openQuickRecord = useUIStore((s) => s.openQuickRecord);
  const setSearchModalOpen = useUIStore((s) => s.setSearchModalOpen);
  const setMobileNavOpen = useUIStore((s) => s.setMobileNavOpen);
  const lastSeenVersion = useUIStore((s) => s.lastSeenVersion);

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { greeting, dateLine } = getShanghaiGreetingAndDate();
  const hasUnreadRelease = lastSeenVersion !== CURRENT_VERSION;

  // Automatically close dropdown whenever the Quick Record modal opens
  useEffect(() => {
    if (quickRecordOpen) {
      setDropdownOpen(false);
    }
  }, [quickRecordOpen]);

  // Close dropdown on outside click or Escape key
  useEffect(() => {
    if (!dropdownOpen) return;
    const handleOutside = (e: Event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDropdownOpen(false);
    };
    document.addEventListener('pointerdown', handleOutside);
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [dropdownOpen]);

  const handleSelectQuick = (tab: QuickRecordTab) => {
    setDropdownOpen(false);
    openQuickRecord(tab);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40 h-topbar bg-topbar border-b border-line px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
      {/* Left: Mobile Hamburger (< lg) + Brand Logo + Version Pill + Greeting */}
      <div className="flex items-center gap-2 sm:gap-4 min-w-0">
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          aria-label="打开导航菜单"
          className="lg:hidden w-9 h-9 rounded-control flex items-center justify-center text-ink hover:bg-subtle transition-colors shrink-0"
        >
          <Menu className="w-5 h-5 stroke-[1.75]" />
        </button>

        <Link
          to="/"
          className="flex items-center gap-1.5 sm:gap-2 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-control"
        >
          <span className="text-[18px] sm:text-[20px] font-bold tracking-tight text-ink">
            LifeOS
          </span>
          <span className="bg-brand text-white text-[10px] sm:text-[11px] font-medium px-1.5 sm:px-2 py-0.5 rounded-full tabular-num">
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

      {/* Center: Global Search Trigger (Desktop full input bar) */}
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

      {/* Right: Compact Search (< lg) + Quick Record Dropdown + Bell + Theme Toggle + Avatar */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {/* Medium & Small Screen Search Icon Trigger */}
        <button
          type="button"
          onClick={() => setSearchModalOpen(true)}
          aria-label="打开全局搜索"
          title="全局搜索 (⌘K / Ctrl+K)"
          className="lg:hidden w-9 h-9 rounded-control flex items-center justify-center text-muted hover:text-ink hover:bg-subtle transition-colors"
        >
          <Search className="w-[18px] h-[18px] stroke-[1.6]" />
        </button>

        <div className="relative" ref={dropdownRef}>
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => {
                setDropdownOpen(false);
                openQuickRecord('task');
              }}
              aria-label="快速记录"
              title="快速记录"
              className="h-9 bg-brand hover:opacity-95 text-white px-2.5 sm:pl-3.5 sm:pr-2.5 rounded-l-control text-[13px] font-medium flex items-center gap-1.5 transition-opacity"
            >
              <Plus className="w-4 h-4 stroke-[2.2]" />
              <span className="hidden sm:inline">快速记录</span>
            </button>
            <button
              type="button"
              aria-label="选择快速记录类型"
              aria-expanded={dropdownOpen}
              onClick={() => setDropdownOpen((v) => !v)}
              className="h-9 bg-brand hover:opacity-95 text-white px-1.5 sm:px-2 rounded-r-control border-l border-white/20 flex items-center justify-center transition-opacity"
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
          aria-label="查看更新日志"
          className="hidden sm:flex w-9 h-9 rounded-control items-center justify-center text-muted hover:text-ink hover:bg-subtle relative transition-colors"
        >
          <Bell className="w-[18px] h-[18px] stroke-[1.5]" />
          {hasUnreadRelease && (
            <span className="absolute top-2 right-2 w-2 h-2 bg-status-danger rounded-full" />
          )}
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
