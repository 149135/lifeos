import React from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { ExpenseSlice } from '../../hooks/useDashboardMetrics';
import { ModuleCardHeader } from './ModuleCardHeader';

export interface FinanceModuleCardProps {
  readonly netWorth: number;
  readonly monthlyExpense: number;
  readonly budgetUsedPercent: number;
  readonly expenseByCategory: ReadonlyArray<ExpenseSlice>;
  readonly onHide: () => void;
  readonly onMovePrev?: () => void;
  readonly onMoveNext?: () => void;
  readonly onResetLayout?: () => void;
}

export const FinanceModuleCard: React.FC<FinanceModuleCardProps> = ({
  netWorth,
  monthlyExpense,
  budgetUsedPercent,
  expenseByCategory,
  onHide,
  onMovePrev,
  onMoveNext,
  onResetLayout,
}) => {
  const activeSlices = expenseByCategory.filter((s) => s.value > 0);

  return (
    <section className="h-full bg-surface border border-line rounded-card p-5 shadow-card flex flex-col justify-between gap-4">
      <div>
        <ModuleCardHeader
          title="理财模块"
          to="/finance"
          cardKey="finance"
          dotColorClass="bg-module-finance"
          onHide={onHide}
          onMovePrev={onMovePrev}
          onMoveNext={onMoveNext}
          onResetLayout={onResetLayout}
        />

        {/* Net Asset Readout */}
        <div className="mb-4">
          <span className="text-[12px] text-muted">总资产净值</span>
          <div className="text-[28px] leading-9 font-bold text-ink mt-0.5 tabular-num">
            ¥ {netWorth.toLocaleString('zh-CN')}
          </div>
        </div>

        {/* Expense Donut Chart + Legend */}
        <div className="flex items-center gap-4 mb-4">
          <div className="w-28 h-28 shrink-0 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={activeSlices.length > 0 ? [...activeSlices] : [{ name: '暂无', value: 1, percent: 100, colorVar: 'var(--color-track)' }]}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={32}
                  outerRadius={48}
                  paddingAngle={2}
                  stroke="none"
                  isAnimationActive={false}
                >
                  {(activeSlices.length > 0 ? activeSlices : [{ name: '暂无', value: 1, percent: 100, colorVar: 'var(--color-track)' }]).map((slice) => (
                    <Cell key={slice.name} fill={slice.colorVar} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: 'var(--color-text-primary)',
                  }}
                  formatter={(value: number) => [`¥ ${value.toLocaleString('zh-CN')}`, '支出']}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[10px] text-muted">本月支出</span>
              <span className="text-[11px] font-semibold text-ink tabular-num">
                ¥{monthlyExpense.toLocaleString('zh-CN')}
              </span>
            </div>
          </div>

          <div className="flex-1 flex flex-col gap-1.5 min-w-0">
            {expenseByCategory.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between text-[12px] gap-2"
              >
                <span className="flex items-center gap-1.5 text-muted truncate">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: item.colorVar }}
                  />
                  <span>{item.name}</span>
                </span>
                <span className="text-ink font-medium tabular-num shrink-0">
                  {item.percent}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Budget Progress Bar */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-[12px]">
          <span className="text-muted">本月预算使用进度</span>
          <span
            className={`font-medium tabular-num ${
              budgetUsedPercent >= 90 ? 'text-status-danger' : 'text-ink'
            }`}
          >
            已用 {budgetUsedPercent}%
          </span>
        </div>
        <div className="w-full h-2 bg-track rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${
              budgetUsedPercent >= 90 ? 'bg-status-danger' : 'bg-module-finance'
            }`}
            style={{ width: `${budgetUsedPercent}%` }}
          />
        </div>
      </div>
    </section>
  );
};
