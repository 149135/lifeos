import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Sparkles, X } from 'lucide-react';
import { CURRENT_RELEASE, CURRENT_VERSION } from '../../config/changelog';
import { useUIStore } from '../../store';

export interface OnboardingBubbleProps {
  readonly className?: string;
}

export const OnboardingBubble: React.FC<OnboardingBubbleProps> = () => {
  const lastSeenVersion = useUIStore((s) => s.lastSeenVersion);
  const markVersionSeen = useUIStore((s) => s.markVersionSeen);

  const shouldShow = lastSeenVersion !== CURRENT_VERSION;

  useEffect(() => {
    if (!shouldShow) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        markVersionSeen(CURRENT_VERSION);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [shouldShow, markVersionSeen]);

  if (!shouldShow) return null;

  const bullets = CURRENT_RELEASE.onboardingBullets ?? [
    '新增 AI 智能洞察与周报规则分析',
    '全新目标 OKR 进度追踪模块',
    '模块卡片支持右上角 ⋯ 隐藏与拖拽排序',
  ];

  const handleDismiss = () => {
    markVersionSeen(CURRENT_VERSION);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-modal-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) handleDismiss();
      }}
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md bg-surface border border-line rounded-card shadow-popover overflow-hidden">
        {/* Top Accent Header */}
        <div className="px-6 pt-5 pb-4 bg-insight-bg border-b border-insight-border flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-control bg-brand text-white flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 stroke-[1.75]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3
                  id="onboarding-modal-title"
                  className="text-[16px] font-bold text-ink"
                >
                  LifeOS {CURRENT_VERSION.replace(/^v/i, '')} 新功能
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-brand-tint text-brand-tint-text text-[10px] font-semibold tabular-num">
                  {CURRENT_VERSION}
                </span>
              </div>
              <p className="text-[12px] text-muted mt-1 leading-5">
                {CURRENT_RELEASE.summary}
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="关闭新功能引导"
            onClick={handleDismiss}
            className="w-7 h-7 rounded-control flex items-center justify-center text-muted hover:text-ink hover:bg-surface/70 transition-colors shrink-0"
          >
            <X className="w-4 h-4 stroke-[1.75]" />
          </button>
        </div>

        {/* Highlights Body */}
        <div className="px-6 py-5 flex flex-col gap-3">
          <ul className="flex flex-col gap-2.5 text-[13px] text-ink leading-5">
            {bullets.map((line) => (
              <li key={line} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-module-life shrink-0 mt-0.5 stroke-[2]" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-canvas border-t border-line flex items-center justify-between gap-3">
          <Link
            to="/changelog"
            onClick={handleDismiss}
            className="text-[13px] font-medium text-brand-deep hover:underline"
          >
            查看完整更新日志 →
          </Link>
          <button
            type="button"
            onClick={handleDismiss}
            className="h-9 px-5 rounded-control bg-brand hover:opacity-95 text-white text-[13px] font-medium transition-opacity"
          >
            知道了
          </button>
        </div>
      </div>
    </div>
  );
};
