import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, X } from 'lucide-react';
import { CURRENT_RELEASE, CURRENT_VERSION } from '../../config/changelog';
import { useUIStore } from '../../store';

export interface OnboardingBubbleProps {
  readonly className?: string;
}

export const OnboardingBubble: React.FC<OnboardingBubbleProps> = () => {
  const lastSeenVersion = useUIStore((s) => s.lastSeenVersion);
  const markVersionSeen = useUIStore((s) => s.markVersionSeen);

  // Show automatically whenever a new release version has not yet been acknowledged
  if (lastSeenVersion === CURRENT_VERSION) return null;

  const bullets = CURRENT_RELEASE.onboardingBullets ?? [
    '新增 AI 智能洞察与 AI 周报入口',
    '全新目标 OKR 进度追踪模块',
    '模块卡片支持右上角 ⋯ 隐藏与拖拽排序',
  ];

  const handleDismiss = () => {
    markVersionSeen(CURRENT_VERSION);
  };

  return (
    <aside
      aria-label={`LifeOS ${CURRENT_VERSION} 新功能引导`}
      className="fixed bottom-5 right-5 z-40 w-[310px] bg-surface border border-insight-border rounded-card shadow-popover p-4"
    >
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-brand stroke-[1.75]" />
          <h4 className="text-[13px] font-semibold text-ink">
            LifeOS {CURRENT_VERSION.replace(/^v/i, '')} 新功能
          </h4>
        </div>
        <button
          type="button"
          aria-label="关闭引导提示"
          onClick={handleDismiss}
          className="w-6 h-6 rounded-control flex items-center justify-center text-muted hover:text-ink hover:bg-subtle transition-colors"
        >
          <X className="w-3.5 h-3.5 stroke-[1.75]" />
        </button>
      </div>

      <ul className="text-[12px] text-muted space-y-1.5 mb-3.5 leading-5">
        {bullets.map((line) => (
          <li key={line}>• {line}</li>
        ))}
      </ul>

      <div className="flex items-center justify-between">
        <Link
          to="/changelog"
          onClick={handleDismiss}
          className="text-[12px] font-medium text-brand-deep hover:underline"
        >
          查看更新日志
        </Link>
        <button
          type="button"
          onClick={handleDismiss}
          className="h-7 px-3 rounded-control bg-brand hover:opacity-95 text-white text-[12px] font-medium transition-opacity"
        >
          知道了
        </button>
      </div>
    </aside>
  );
};
