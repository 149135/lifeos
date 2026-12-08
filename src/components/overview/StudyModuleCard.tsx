import React from 'react';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { StudyDayBar } from '../../hooks/useDashboardMetrics';
import type { StudyItem } from '../../types/lifeos';
import { ModuleCardHeader } from './ModuleCardHeader';

export interface StudyModuleCardProps {
  readonly bars: ReadonlyArray<StudyDayBar>;
  readonly weeklyStudyHours: number;
  readonly items: ReadonlyArray<StudyItem>;
  readonly onHide: () => void;
  readonly onMovePrev?: () => void;
  readonly onMoveNext?: () => void;
  readonly onResetLayout?: () => void;
}

export const StudyModuleCard: React.FC<StudyModuleCardProps> = ({
  bars,
  weeklyStudyHours,
  items,
  onHide,
  onMovePrev,
  onMoveNext,
  onResetLayout,
}) => {
  return (
    <section className="h-full bg-surface border border-line rounded-card p-5 shadow-card flex flex-col justify-between gap-5">
      <div>
        <ModuleCardHeader
          title="学习模块"
          to="/study"
          cardKey="study"
          dotColorClass="bg-module-study"
          onHide={onHide}
          onMovePrev={onMovePrev}
          onMoveNext={onMoveNext}
          onResetLayout={onResetLayout}
        />

        {/* 7-Day Study Duration Bar Chart */}
        <div className="flex flex-col gap-2 mb-5">
          <div className="flex items-center justify-between text-[12px]">
            <span className="font-semibold text-muted">近 7 天学习时长（小时）</span>
            <span className="font-medium text-module-study tabular-num">
              总计 {weeklyStudyHours}h
            </span>
          </div>

          <div className="h-36 bg-canvas border border-line rounded-control px-3 pt-3 pb-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[...bars]} barCategoryGap="24%">
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'var(--color-text-secondary)', fontSize: 11 }}
                />
                <YAxis hide domain={[0, 'dataMax + 0.5']} />
                <Tooltip
                  cursor={{ fill: 'var(--color-subtle)' }}
                  contentStyle={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: 'var(--color-text-primary)',
                  }}
                  formatter={(value: number) => [`${value} 小时`, '学习时长']}
                />
                <Bar
                  dataKey="hours"
                  fill="var(--color-study)"
                  radius={[4, 4, 0, 0]}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Active Books & Courses */}
        <div className="flex flex-col gap-3">
          <span className="text-[12px] font-semibold text-muted">正在进行</span>
          {items.map((item) => (
            <div key={item.id} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-[13px] gap-2">
                <span className="font-medium text-ink truncate">{item.title}</span>
                <span className="text-muted tabular-num shrink-0">{item.progress}%</span>
              </div>
              <div className="w-full h-2 bg-track rounded-full overflow-hidden">
                <div
                  className="h-full bg-module-study rounded-full transition-all"
                  style={{ width: `${item.progress}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
