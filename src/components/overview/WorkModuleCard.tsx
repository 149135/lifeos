import React from 'react';
import type { TaskPriority, WorkProject, WorkTask } from '../../types/lifeos';
import { ModuleCardHeader } from './ModuleCardHeader';

export interface WorkModuleCardProps {
  readonly tasks: ReadonlyArray<WorkTask>;
  readonly projects: ReadonlyArray<WorkProject>;
  readonly onToggleTask: (taskId: string) => void;
  readonly onHide: () => void;
  readonly onMovePrev?: () => void;
  readonly onMoveNext?: () => void;
  readonly onResetLayout?: () => void;
}

function getPriorityClass(priority: TaskPriority): string {
  if (priority === 'P0') return 'bg-status-danger-bg text-status-danger-text';
  if (priority === 'P1') return 'bg-brand-tint text-brand-tint-text';
  return 'bg-subtle text-muted';
}

export const WorkModuleCard: React.FC<WorkModuleCardProps> = ({
  tasks,
  projects,
  onToggleTask,
  onHide,
  onMovePrev,
  onMoveNext,
  onResetLayout,
}) => {
  return (
    <section className="h-full bg-surface border border-line rounded-card p-5 shadow-card flex flex-col justify-between gap-5">
      <div>
        <ModuleCardHeader
          title="工作模块"
          to="/work"
          cardKey="work"
          dotColorClass="bg-module-work"
          onHide={onHide}
          onMovePrev={onMovePrev}
          onMoveNext={onMoveNext}
          onResetLayout={onResetLayout}
        />

        {/* Today's Task Checklist */}
        <div className="flex flex-col gap-2.5 mb-5">
          <span className="text-[12px] font-semibold text-muted">今日待办清单</span>
          {tasks.length === 0 ? (
            <div className="p-4 rounded-control bg-canvas border border-line text-[13px] text-muted text-center">
              今日暂无待办事项，点击顶部「+ 快速记录」添加
            </div>
          ) : (
            tasks.map((task) => (
              <label
                key={task.id}
                className="flex items-center justify-between gap-3 px-3 py-2.5 bg-canvas border border-line rounded-control cursor-pointer hover:border-brand/40 transition-colors"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => onToggleTask(task.id)}
                    className="w-4 h-4 rounded-tag accent-brand cursor-pointer shrink-0"
                  />
                  <span
                    className={`text-[14px] truncate ${
                      task.completed ? 'line-through text-muted' : 'text-ink'
                    }`}
                  >
                    {task.title}
                  </span>
                </span>

                <span className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-[11px] font-medium px-2 py-0.5 rounded-tag ${getPriorityClass(
                      task.priority,
                    )}`}
                  >
                    {task.priority}
                  </span>
                  <span className="text-[12px] text-muted tabular-num">{task.dueTime}</span>
                </span>
              </label>
            ))
          )}
        </div>

        {/* Active Projects */}
        <div className="flex flex-col gap-3">
          <span className="text-[12px] font-semibold text-muted">进行中项目</span>
          {projects.map((proj) => (
            <div key={proj.id} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-[13px]">
                <span className="font-medium text-ink">{proj.name}</span>
                <span className="text-muted tabular-num">{proj.progress}%</span>
              </div>
              <div className="w-full h-2 bg-track rounded-full overflow-hidden">
                <div
                  className="h-full bg-module-work rounded-full transition-all"
                  style={{ width: `${proj.progress}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
