import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Info,
  Sparkles,
} from 'lucide-react';
import { useDashboardMetrics } from '../hooks/useDashboardMetrics';
import type { InsightRuleCard } from '../utils/aiInsightEngine';

const SEVERITY_BADGE: Record<
  InsightRuleCard['severity'],
  { label: string; className: string; icon: React.ComponentType<{ className?: string }> }
> = {
  positive: {
    label: '正向趋势',
    className: 'bg-status-success/12 text-status-success',
    icon: CheckCircle2,
  },
  warning: {
    label: '重点关注',
    className: 'bg-status-danger/12 text-status-danger',
    icon: AlertTriangle,
  },
  info: {
    label: '节奏提示',
    className: 'bg-brand-soft text-brand-deep',
    icon: Info,
  },
};

export const AiReportPage: React.FC = () => {
  const metrics = useDashboardMetrics();
  const { aiInsightReport } = metrics;

  return (
    <div className="flex flex-col gap-5 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-brand stroke-[1.75]" />
            <h1 className="text-[22px] leading-7 font-bold text-ink">AI 智能周报</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-brand-tint text-brand-tint-text text-[11px] font-semibold">
              NEW
            </span>
          </div>
          <p className="text-[13px] text-muted mt-1">
            基于本地多模块数据实时生成的跨维度行为分析与行动建议
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-control bg-surface border border-line text-[12px] text-muted self-start sm:self-auto">
          <Cpu className="w-3.5 h-3.5 text-brand" />
          {aiInsightReport.engineLabel}
        </span>
      </div>

      {/* Headline Summary Card */}
      <section className="bg-insight-bg border border-insight-border rounded-card p-6 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-tag bg-brand text-white text-[11px] font-semibold">
            本周核心结论
          </span>
          <span className="text-[12px] text-muted tabular-num">
            实时采集自工作 · 学习 · 生活 · 理财本地数据
          </span>
        </div>
        <p className="text-[15px] font-medium text-ink leading-7">
          {aiInsightReport.headline}
        </p>
      </section>

      {/* Rule Breakdown Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {aiInsightReport.rules.map((rule) => {
          const meta = SEVERITY_BADGE[rule.severity];
          const Icon = meta.icon;
          return (
            <article
              key={rule.id}
              className="bg-surface border border-line rounded-card p-5 shadow-card flex flex-col justify-between gap-4"
            >
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${meta.className}`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {meta.label}
                  </span>
                </div>
                <h2 className="text-[15px] font-semibold text-ink">{rule.title}</h2>
                <p className="text-[13px] text-muted leading-6">{rule.summary}</p>
              </div>

              <div className="pt-3 border-t border-line flex justify-end">
                <Link
                  to={rule.actionPath}
                  className="text-[12px] font-medium text-brand-deep hover:underline inline-flex items-center gap-1"
                >
                  <span>{rule.actionText}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
};
