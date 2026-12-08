import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

export interface AiInsightBannerProps {
  readonly insightText: string;
}

export const AiInsightBanner: React.FC<AiInsightBannerProps> = ({ insightText }) => {
  return (
    <section
      aria-label="AI 智能洞察"
      className="bg-insight-bg border border-insight-border rounded-card px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-8 h-8 rounded-control bg-surface border border-insight-border text-brand flex items-center justify-center shrink-0">
          <Sparkles className="w-4 h-4 stroke-[1.75]" />
        </div>
        <span className="bg-brand text-white text-[11px] font-semibold px-2.5 py-1 rounded-tag whitespace-nowrap shrink-0">
          AI 智能洞察
        </span>
        <p className="text-[13px] text-ink leading-5">{insightText}</p>
      </div>

      <Link
        to="/ai-report"
        className="text-[13px] font-medium text-brand-deep hover:underline whitespace-nowrap shrink-0 self-end sm:self-center"
      >
        查看完整周报 →
      </Link>
    </section>
  );
};
