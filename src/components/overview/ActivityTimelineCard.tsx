import React from 'react';
import type { ModuleKey, TimelineActivity } from '../../types/lifeos';
import { ModuleCardHeader } from './ModuleCardHeader';

export interface ActivityTimelineCardProps {
  readonly activities: ReadonlyArray<TimelineActivity>;
  readonly onHide?: () => void;
  readonly onMovePrev?: () => void;
  readonly onMoveNext?: () => void;
  readonly onResetLayout?: () => void;
}

const MODULE_DOT_MAP: Record<ModuleKey, string> = {
  life: 'bg-module-life',
  work: 'bg-module-work',
  study: 'bg-module-study',
  skill: 'bg-module-skill',
  finance: 'bg-module-finance',
};

export const ActivityTimelineCard: React.FC<ActivityTimelineCardProps> = ({
  activities,
  onHide,
  onMovePrev,
  onMoveNext,
  onResetLayout,
}) => {
  return (
    <section className="h-full bg-surface border border-line rounded-card p-5 shadow-card flex flex-col">
      <ModuleCardHeader
        title="最近动态时间线"
        to="/journal"
        cardKey="timeline"
        onHide={onHide}
        onMovePrev={onMovePrev}
        onMoveNext={onMoveNext}
        onResetLayout={onResetLayout}
      />

      <div className="relative flex flex-col gap-4 pl-6 before:content-[''] before:absolute before:top-2 before:bottom-2 before:left-[7px] before:w-0.5 before:bg-line">
        {activities.map((act) => (
          <div key={act.id} className="relative flex items-start">
            <span
              className={`absolute -left-6 top-3.5 w-3.5 h-3.5 rounded-full ring-4 ring-surface ${MODULE_DOT_MAP[act.module]}`}
            />
            <div className="flex-1 bg-canvas border border-line rounded-control px-4 py-3">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[14px] font-semibold text-ink">{act.title}</span>
                <span className="text-[12px] text-muted tabular-num shrink-0">
                  {act.timeLabel}
                </span>
              </div>
              <p className="text-[13px] text-muted leading-5">{act.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
