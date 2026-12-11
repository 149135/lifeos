import React from 'react';
import type { HeatmapCell } from '../../hooks/useDashboardMetrics';
import type { DailyHealthRecord } from '../../types/lifeos';
import { ModuleCardHeader } from './ModuleCardHeader';

export interface LifeModuleCardProps {
  readonly heatmapCells: ReadonlyArray<HeatmapCell>;
  readonly todayHealth: DailyHealthRecord;
  readonly onHide: () => void;
  readonly onMovePrev?: () => void;
  readonly onMoveNext?: () => void;
  readonly onResetLayout?: () => void;
}

function getHeatCellClass(intensity: HeatmapCell['intensity']): string {
  switch (intensity) {
    case 4:
      return 'bg-life-h4';
    case 3:
      return 'bg-life-h3';
    case 2:
      return 'bg-life-h2';
    case 1:
      return 'bg-life-h1';
    default:
      return 'bg-heatmap-empty';
  }
}

export const LifeModuleCard: React.FC<LifeModuleCardProps> = ({
  heatmapCells,
  todayHealth,
  onHide,
  onMovePrev,
  onMoveNext,
  onResetLayout,
}) => {
  return (
    <section className="h-full bg-surface border border-line rounded-card p-5 shadow-card flex flex-col justify-between gap-5">
      <div>
        <ModuleCardHeader
          title="生活模块"
          to="/life"
          cardKey="life"
          dotColorClass="bg-module-life"
          onHide={onHide}
          onMovePrev={onMovePrev}
          onMoveNext={onMoveNext}
          onResetLayout={onResetLayout}
        />

        {/* 12-Week Habit Heatmap (12 columns x 7 rows = 84 days) */}
        <div className="flex flex-col gap-2 mb-5">
          <div className="flex items-center justify-between text-[12px]">
            <span className="font-semibold text-muted">习惯打卡热力图（近 12 周）</span>
            <span className="flex items-center gap-1 text-[11px] text-muted">
              <span>少</span>
              <span className="w-2.5 h-2.5 rounded-[2px] bg-heatmap-empty" />
              <span className="w-2.5 h-2.5 rounded-[2px] bg-life-h2" />
              <span className="w-2.5 h-2.5 rounded-[2px] bg-life-h4" />
              <span>多</span>
            </span>
          </div>

          <div className="bg-canvas border border-line rounded-control p-3 overflow-x-auto flex justify-center">
            <div className="grid grid-flow-col grid-rows-7 gap-[3px] w-fit">
              {heatmapCells.map((cell) => (
                <div
                  key={cell.date}
                  title={`${cell.date}：完成 ${cell.count} 项习惯`}
                  className={`w-[12px] h-[12px] rounded-[2px] ${getHeatCellClass(
                    cell.intensity,
                  )}`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* 3 Mini Health Indicators */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="bg-canvas border border-line rounded-control py-3 px-2 flex flex-col items-center text-center">
            <span className="text-[11px] text-muted">今日睡眠</span>
            <span className="text-[17px] font-bold text-ink mt-1 tabular-num whitespace-nowrap">
              {todayHealth.sleepHours}h
            </span>
          </div>
          <div className="bg-canvas border border-line rounded-control py-3 px-2 flex flex-col items-center text-center">
            <span className="text-[11px] text-muted">今日步数</span>
            <span className="text-[17px] font-bold text-ink mt-1 tabular-num whitespace-nowrap">
              {todayHealth.steps.toLocaleString('zh-CN')}
            </span>
          </div>
          <div className="bg-canvas border border-line rounded-control py-3 px-2 flex flex-col items-center text-center">
            <span className="text-[11px] text-muted">今日心情</span>
            <span className="text-[15px] font-semibold text-ink mt-1 whitespace-nowrap">
              {todayHealth.moodEmoji} {todayHealth.mood}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
