import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Search, X } from 'lucide-react';
import { CURRENT_VERSION } from '../../config/changelog';
import {
  useFinanceStore,
  useHabitStore,
  useStudyStore,
  useTaskStore,
  useUIStore,
} from '../../store';

export interface SearchModalProps {
  readonly className?: string;
}

const ROUTE_SHORTCUTS = [
  { label: '总览控制台', path: '/' },
  { label: '生活详情页', path: '/life' },
  { label: '工作详情页', path: '/work' },
  { label: '学习详情页', path: '/study' },
  { label: '能力详情页', path: '/skill' },
  { label: '理财详情页', path: '/finance' },
  { label: 'AI 智能周报', path: '/ai-report' },
  { label: '日记随笔', path: '/journal' },
  { label: '目标计划 (OKR)', path: '/goals' },
  { label: '习惯打卡', path: '/habits' },
  { label: '系统设置', path: '/settings' },
  { label: `${CURRENT_VERSION} 更新日志`, path: '/changelog' },
] as const;

export const SearchModal: React.FC<SearchModalProps> = () => {
  const isOpen = useUIStore((s) => s.searchModalOpen);
  const setOpen = useUIStore((s) => s.setSearchModalOpen);
  const tasks = useTaskStore((s) => s.tasks);
  const studyLogs = useStudyStore((s) => s.logs);
  const transactions = useFinanceStore((s) => s.transactions);
  const journals = useHabitStore((s) => s.journals);

  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, setOpen]);

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();
  const matchedRoutes = q
    ? ROUTE_SHORTCUTS.filter((r) => r.label.toLowerCase().includes(q))
    : [];
  const matchedTasks = q
    ? tasks.filter((t) => t.title.toLowerCase().includes(q)).slice(0, 5)
    : [];
  const matchedStudy = q
    ? studyLogs.filter((l) => l.topic.toLowerCase().includes(q)).slice(0, 4)
    : [];
  const matchedTx = q
    ? transactions
        .filter(
          (tx) =>
            tx.note.toLowerCase().includes(q) || tx.category.toLowerCase().includes(q),
        )
        .slice(0, 4)
    : [];
  const matchedJournals = q
    ? journals
        .filter(
          (j) =>
            j.title.toLowerCase().includes(q) || j.summary.toLowerCase().includes(q),
        )
        .slice(0, 4)
    : [];

  const go = (path: string) => {
    setOpen(false);
    navigate(path);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="全局搜索"
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-stretch lg:items-start justify-center lg:pt-20 lg:p-4"
      onClick={() => setOpen(false)}
    >
      {/* Full-screen search panel on < lg screens; centered command palette on >= lg */}
      <div
        className="w-full h-full lg:h-auto lg:max-w-xl bg-surface lg:border border-line lg:rounded-card shadow-popover flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3.5 border-b border-line flex items-center gap-3 shrink-0">
          <Search className="w-4 h-4 text-muted stroke-[1.75] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索任务、学习记录、账单、随笔或页面名称…"
            className="flex-1 bg-transparent text-[14px] text-ink placeholder:text-muted focus:outline-none"
          />
          <kbd className="hidden sm:inline-block text-[11px] font-num bg-subtle border border-line rounded-tag px-1.5 py-0.5 text-muted">
            ESC
          </kbd>
          <button
            type="button"
            aria-label="关闭搜索"
            onClick={() => setOpen(false)}
            className="w-8 h-8 rounded-control flex items-center justify-center text-muted hover:bg-subtle hover:text-ink"
          >
            <X className="w-4 h-4 stroke-[1.75]" />
          </button>
        </div>

        <div className="flex-1 lg:max-h-[420px] overflow-y-auto p-3 flex flex-col gap-3">
          {!q && (
            <div>
              <div className="px-2 pb-1.5 text-[11px] font-semibold text-muted">
                快捷页面跳转
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                {ROUTE_SHORTCUTS.map((r) => (
                  <button
                    key={r.path}
                    type="button"
                    onClick={() => go(r.path)}
                    className="w-full px-3 py-2 rounded-control text-left text-[13px] text-ink hover:bg-subtle flex items-center justify-between transition-colors"
                  >
                    <span>{r.label}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-muted" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {q && matchedRoutes.length > 0 && (
            <div>
              <div className="px-2 pb-1 text-[11px] font-semibold text-muted">页面导航</div>
              {matchedRoutes.map((r) => (
                <button
                  key={r.path}
                  type="button"
                  onClick={() => go(r.path)}
                  className="w-full px-3 py-2 rounded-control text-left text-[13px] text-ink hover:bg-subtle flex items-center justify-between"
                >
                  <span>{r.label}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-muted" />
                </button>
              ))}
            </div>
          )}

          {q && matchedTasks.length > 0 && (
            <div>
              <div className="px-2 pb-1 text-[11px] font-semibold text-muted">工作任务</div>
              {matchedTasks.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => go('/work')}
                  className="w-full px-3 py-2 rounded-control text-left text-[13px] text-ink hover:bg-subtle flex items-center justify-between"
                >
                  <span className="truncate pr-2">{t.title}</span>
                  <span className="text-[11px] text-muted shrink-0">{t.priority}</span>
                </button>
              ))}
            </div>
          )}

          {q && matchedStudy.length > 0 && (
            <div>
              <div className="px-2 pb-1 text-[11px] font-semibold text-muted">学习记录</div>
              {matchedStudy.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => go('/study')}
                  className="w-full px-3 py-2 rounded-control text-left text-[13px] text-ink hover:bg-subtle flex items-center justify-between"
                >
                  <span className="truncate pr-2">{l.topic}</span>
                  <span className="text-[11px] text-muted tabular-num shrink-0">{l.hours}h</span>
                </button>
              ))}
            </div>
          )}

          {q && matchedTx.length > 0 && (
            <div>
              <div className="px-2 pb-1 text-[11px] font-semibold text-muted">收支流水</div>
              {matchedTx.map((tx) => (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => go('/finance')}
                  className="w-full px-3 py-2 rounded-control text-left text-[13px] text-ink hover:bg-subtle flex items-center justify-between"
                >
                  <span className="truncate pr-2">
                    [{tx.category}] {tx.note}
                  </span>
                  <span className="text-[12px] tabular-num font-medium shrink-0">
                    {tx.type === 'income' ? '+' : '-'}¥{tx.amount}
                  </span>
                </button>
              ))}
            </div>
          )}

          {q && matchedJournals.length > 0 && (
            <div>
              <div className="px-2 pb-1 text-[11px] font-semibold text-muted">日记随笔</div>
              {matchedJournals.map((j) => (
                <button
                  key={j.id}
                  type="button"
                  onClick={() => go('/journal')}
                  className="w-full px-3 py-2 rounded-control text-left text-[13px] text-ink hover:bg-subtle flex items-center justify-between"
                >
                  <span className="truncate pr-2">{j.title}</span>
                  <span className="text-[11px] text-muted tabular-num shrink-0">{j.date}</span>
                </button>
              ))}
            </div>
          )}

          {q &&
            matchedRoutes.length === 0 &&
            matchedTasks.length === 0 &&
            matchedStudy.length === 0 &&
            matchedTx.length === 0 &&
            matchedJournals.length === 0 && (
              <div className="py-12 text-center text-[13px] text-muted">
                未找到与「{query}」匹配的记录
              </div>
            )}
        </div>
      </div>
    </div>
  );
};
