import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  EyeOff,
  GripVertical,
  MoreHorizontal,
  RotateCcw,
} from 'lucide-react';
import type { DashboardCardKey } from '../../types/lifeos';

export interface ModuleCardHeaderProps {
  readonly title: string;
  readonly to: string;
  readonly cardKey?: DashboardCardKey;
  readonly dotColorClass?: string;
  readonly onHide?: () => void;
  readonly onMovePrev?: () => void;
  readonly onMoveNext?: () => void;
  readonly onResetLayout?: () => void;
  readonly extraAction?: React.ReactNode;
}

export const ModuleCardHeader: React.FC<ModuleCardHeaderProps> = ({
  title,
  to,
  dotColorClass,
  onHide,
  onMovePrev,
  onMoveNext,
  onResetLayout,
  extraAction,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  return (
    <div className="flex items-center justify-between gap-2 mb-5">
      <div className="flex items-center gap-2 min-w-0">
        <span
          title="拖拽卡片可自定义排序"
          className="text-muted/50 hover:text-muted cursor-grab active:cursor-grabbing shrink-0"
        >
          <GripVertical className="w-4 h-4 stroke-[1.75]" />
        </span>
        {dotColorClass && (
          <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${dotColorClass}`} />
        )}
        <h3 className="text-[17px] font-semibold text-ink truncate">{title}</h3>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {extraAction}
        <Link
          to={to}
          className="text-[13px] font-medium text-brand-deep hover:underline whitespace-nowrap"
        >
          查看全部 →
        </Link>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            aria-label={`${title}更多操作`}
            onClick={() => setMenuOpen((v) => !v)}
            className="w-7 h-7 rounded-control flex items-center justify-center text-muted hover:text-ink hover:bg-subtle transition-colors"
          >
            <MoreHorizontal className="w-4 h-4 stroke-[1.75]" />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-1 w-40 bg-surface border border-line rounded-control shadow-popover py-1 z-30"
            >
              <Link
                to={to}
                role="menuitem"
                onClick={() => setMenuOpen(false)}
                className="w-full px-3 py-1.5 text-[12px] text-ink hover:bg-subtle flex items-center gap-2"
              >
                <ExternalLink className="w-3.5 h-3.5 text-muted" />
                <span>进入模块详情</span>
              </Link>
              {onMovePrev && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onMovePrev();
                  }}
                  className="w-full px-3 py-1.5 text-[12px] text-ink hover:bg-subtle flex items-center gap-2 text-left"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-muted" />
                  <span>前移一位</span>
                </button>
              )}
              {onMoveNext && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onMoveNext();
                  }}
                  className="w-full px-3 py-1.5 text-[12px] text-ink hover:bg-subtle flex items-center gap-2 text-left"
                >
                  <ArrowRight className="w-3.5 h-3.5 text-muted" />
                  <span>后移一位</span>
                </button>
              )}
              {onHide && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onHide();
                  }}
                  className="w-full px-3 py-1.5 text-[12px] text-muted hover:text-ink hover:bg-subtle flex items-center gap-2 text-left"
                >
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>暂时隐藏卡片</span>
                </button>
              )}
              {onResetLayout && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onResetLayout();
                  }}
                  className="w-full px-3 py-1.5 text-[12px] text-brand-deep hover:bg-subtle flex items-center gap-2 text-left border-t border-line mt-1 pt-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>恢复默认布局</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
