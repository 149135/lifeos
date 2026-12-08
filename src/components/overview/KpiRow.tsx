import React from 'react';
import { BookOpen, CheckCircle2, Flame, TrendingUp, Wallet } from 'lucide-react';
import { Line, LineChart, ResponsiveContainer } from 'recharts';
import type { BalanceTrendPoint } from '../../hooks/useDashboardMetrics';

export interface KpiRowProps {
  readonly taskCompletionRate: number;
  readonly completedTodayTasks: number;
  readonly totalTodayTasks: number;
  readonly weeklyStudyHours: number;
  readonly studyWowPercent: number;
  readonly monthlyBalance: number;
  readonly balanceTrend: ReadonlyArray<BalanceTrendPoint>;
  readonly habitStreakDays: number;
}

export const KpiRow: React.FC<KpiRowProps> = ({
  taskCompletionRate,
  completedTodayTasks,
  totalTodayTasks,
  weeklyStudyHours,
  studyWowPercent,
  monthlyBalance,
  balanceTrend,
  habitStreakDays,
}) => {
  const ringRadius = 18;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset =
    ringCircumference - (Math.min(100, Math.max(0, taskCompletionRate)) / 100) * ringCircumference;

  return (
    <section
      aria-label="核心指标"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
    >
      {/* KPI 1: 今日任务完成率 (附环形进度) */}
      <div className="bg-surface border border-line rounded-card p-5 shadow-card flex flex-col justify-between gap-3">
        <div className="flex items-start justify-between">
          <span className="text-[13px] font-medium text-muted">今日任务完成率</span>
          <div className="w-9 h-9 rounded-control bg-brand-soft text-module-work flex items-center justify-center">
            <CheckCircle2 className="w-[18px] h-[18px] stroke-[1.5]" />
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-[30px] leading-9 font-bold text-ink tabular-num">
              {taskCompletionRate}%
            </span>
            <span className="text-[12px] text-muted mt-1 tabular-num">
              已完成 {completedTodayTasks} / {totalTodayTasks} 项待办
            </span>
          </div>

          <svg
            width="46"
            height="46"
            viewBox="0 0 46 46"
            aria-label={`任务完成率 ${taskCompletionRate}%`}
            className="shrink-0 -rotate-90"
          >
            <circle
              cx="23"
              cy="23"
              r={ringRadius}
              fill="none"
              stroke="var(--color-track)"
              strokeWidth="4.5"
            />
            <circle
              cx="23"
              cy="23"
              r={ringRadius}
              fill="none"
              stroke="var(--color-work)"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringDashOffset}
            />
          </svg>
        </div>
      </div>

      {/* KPI 2: 本周学习时长 */}
      <div className="bg-surface border border-line rounded-card p-5 shadow-card flex flex-col justify-between gap-3">
        <div className="flex items-start justify-between">
          <span className="text-[13px] font-medium text-muted">本周学习时长</span>
          <div className="w-9 h-9 rounded-control bg-subtle text-module-study flex items-center justify-center">
            <BookOpen className="w-[18px] h-[18px] stroke-[1.5]" />
          </div>
        </div>

        <div className="flex flex-col">
          <div className="flex items-baseline gap-2 whitespace-nowrap">
            <span className="text-[30px] leading-9 font-bold text-ink tabular-num">
              {weeklyStudyHours}
            </span>
            <span className="text-[14px] text-muted font-normal">小时</span>
          </div>
          <div className="flex items-center gap-1.5 mt-1.5 text-[12px]">
            <span className="inline-flex items-center gap-0.5 text-status-success font-medium tabular-num">
              <TrendingUp className="w-3.5 h-3.5 stroke-[1.75]" />
              较上周 {studyWowPercent >= 0 ? `+${studyWowPercent}%` : `${studyWowPercent}%`}
            </span>
          </div>
        </div>
      </div>

      {/* KPI 3: 本月结余 (附迷你趋势线) */}
      <div className="bg-surface border border-line rounded-card p-5 shadow-card flex flex-col justify-between gap-3">
        <div className="flex items-start justify-between">
          <span className="text-[13px] font-medium text-muted">本月结余</span>
          <div className="w-9 h-9 rounded-control bg-subtle text-module-finance flex items-center justify-center">
            <Wallet className="w-[18px] h-[18px] stroke-[1.5]" />
          </div>
        </div>

        <div className="flex items-end justify-between gap-2">
          <div className="flex flex-col min-w-0">
            <span className="text-[28px] leading-9 font-bold text-ink tabular-num whitespace-nowrap">
              {monthlyBalance < 0 ? '-' : ''}¥ {Math.abs(monthlyBalance).toLocaleString('zh-CN')}
            </span>
            <span
              className={`text-[12px] font-medium mt-1 ${
                monthlyBalance >= 0 ? 'text-status-success' : 'text-status-danger'
              }`}
            >
              {monthlyBalance >= 0 ? '收支健康结余' : '本月暂呈赤字'}
            </span>
          </div>

          <div className="w-20 h-10 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={[...balanceTrend]}>
                <Line
                  type="monotone"
                  dataKey="balance"
                  stroke="var(--color-finance)"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* KPI 4: 习惯连续打卡 */}
      <div className="bg-surface border border-line rounded-card p-5 shadow-card flex flex-col justify-between gap-3">
        <div className="flex items-start justify-between">
          <span className="text-[13px] font-medium text-muted">习惯连续打卡</span>
          <div className="w-9 h-9 rounded-control bg-subtle text-module-skill flex items-center justify-center">
            <Flame className="w-[18px] h-[18px] stroke-[1.75]" />
          </div>
        </div>

        <div className="flex flex-col">
          <div className="flex items-baseline gap-2 whitespace-nowrap">
            <span className="text-[30px] leading-9 font-bold text-ink tabular-num">
              {habitStreakDays}
            </span>
            <span className="text-[14px] text-muted">天</span>
            <span className="inline-flex items-center gap-1 text-[12px] font-medium text-module-skill ml-1">
              <Flame className="w-3.5 h-3.5 fill-current" />
              保持中
            </span>
          </div>
          <span className="text-[12px] text-muted mt-1.5">
            {habitStreakDays >= 21 ? '已养成稳定节奏' : '继续保持每日打卡'}
          </span>
        </div>
      </div>
    </section>
  );
};
