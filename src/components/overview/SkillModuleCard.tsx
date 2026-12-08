import React from 'react';
import { TrendingUp } from 'lucide-react';
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import type { SkillDimension } from '../../types/lifeos';
import { ModuleCardHeader } from './ModuleCardHeader';

export interface SkillModuleCardProps {
  readonly skills: ReadonlyArray<SkillDimension>;
  readonly topSkill: SkillDimension | null;
  readonly onHide: () => void;
  readonly onMovePrev?: () => void;
  readonly onMoveNext?: () => void;
  readonly onResetLayout?: () => void;
}

export const SkillModuleCard: React.FC<SkillModuleCardProps> = ({
  skills,
  topSkill,
  onHide,
  onMovePrev,
  onMoveNext,
  onResetLayout,
}) => {
  return (
    <section className="h-full bg-surface border border-line rounded-card p-5 shadow-card flex flex-col justify-between gap-4">
      <div>
        <ModuleCardHeader
          title="能力模块"
          to="/skill"
          cardKey="skill"
          dotColorClass="bg-module-skill"
          onHide={onHide}
          onMovePrev={onMovePrev}
          onMoveNext={onMoveNext}
          onResetLayout={onResetLayout}
        />

        {/* Six-Dimension Skill Radar Chart (Recharts) */}
        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="72%" data={[...skills]}>
              <PolarGrid stroke="var(--color-border)" />
              <PolarAngleAxis
                dataKey="name"
                tick={{ fill: 'var(--color-text-secondary)', fontSize: 11 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--color-surface)',
                  borderColor: 'var(--color-border)',
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: 'var(--color-text-primary)',
                }}
                formatter={(value: number) => [`${value} / 100`, '当前评分']}
              />
              <Radar
                name="上季度"
                dataKey="prevQuarterScore"
                stroke="var(--color-text-secondary)"
                strokeDasharray="3 3"
                fill="var(--color-text-secondary)"
                fillOpacity={0.08}
                isAnimationActive={false}
              />
              <Radar
                name="本月"
                dataKey="score"
                stroke="var(--color-skill)"
                strokeWidth={2}
                fill="var(--color-skill)"
                fillOpacity={0.18}
                isAnimationActive={false}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Monthly Improvement Highlight */}
      {topSkill && (
        <div className="px-3.5 py-2.5 bg-canvas border border-line rounded-control flex items-center justify-between text-[13px]">
          <span className="text-muted">本月提升最多</span>
          <span className="font-semibold text-module-skill inline-flex items-center gap-1 tabular-num">
            {topSkill.name} +{topSkill.monthlyDelta}
            <TrendingUp className="w-3.5 h-3.5 stroke-[2]" />
          </span>
        </div>
      )}
    </section>
  );
};
