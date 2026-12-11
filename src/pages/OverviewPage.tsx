import React, { useMemo, useState } from 'react';
import { Eye, GripVertical, RotateCcw } from 'lucide-react';
import { ActivityTimelineCard } from '../components/overview/ActivityTimelineCard';
import { AiInsightBanner } from '../components/overview/AiInsightBanner';
import { FinanceModuleCard } from '../components/overview/FinanceModuleCard';
import { KpiRow } from '../components/overview/KpiRow';
import { LifeModuleCard } from '../components/overview/LifeModuleCard';
import { OkrModuleCard } from '../components/overview/OkrModuleCard';
import { OnboardingBubble } from '../components/overview/OnboardingBubble';
import { SkillModuleCard } from '../components/overview/SkillModuleCard';
import { StudyModuleCard } from '../components/overview/StudyModuleCard';
import { WorkModuleCard } from '../components/overview/WorkModuleCard';
import { useDashboardMetrics } from '../hooks/useDashboardMetrics';
import { useTaskStore, useUIStore } from '../store';
import { DEFAULT_DASHBOARD_ORDER, type DashboardCardKey } from '../types/lifeos';

export interface OverviewPageProps {
  readonly className?: string;
}

const CARD_SPAN_MAP: Record<DashboardCardKey, string> = {
  work: 'lg:col-span-6',
  study: 'lg:col-span-6',
  life: 'lg:col-span-4',
  skill: 'lg:col-span-4',
  finance: 'lg:col-span-4',
  timeline: 'lg:col-span-8',
  okr: 'lg:col-span-4',
};

const CARD_LABEL_MAP: Record<DashboardCardKey, string> = {
  work: '工作模块',
  study: '学习模块',
  life: '生活模块',
  skill: '能力模块',
  finance: '理财模块',
  timeline: '最近动态时间线',
  okr: '目标 OKR',
};

export const OverviewPage: React.FC<OverviewPageProps> = () => {
  const metrics = useDashboardMetrics();
  const toggleTask = useTaskStore((s) => s.toggleTask);

  const hiddenModules = useUIStore((s) => s.hiddenModules);
  const moduleOrder = useUIStore((s) => s.moduleOrder);
  const toggleHideModule = useUIStore((s) => s.toggleHideModule);
  const showAllModules = useUIStore((s) => s.showAllModules);
  const reorderModules = useUIStore((s) => s.reorderModules);
  const moveModuleByOffset = useUIStore((s) => s.moveModuleByOffset);
  const resetDashboardLayout = useUIStore((s) => s.resetDashboardLayout);
  const openQuickRecord = useUIStore((s) => s.openQuickRecord);
  const touchSyncedAt = useUIStore((s) => s.touchSyncedAt);

  const [draggingKey, setDraggingKey] = useState<DashboardCardKey | null>(null);
  const [dragOverKey, setDragOverKey] = useState<DashboardCardKey | null>(null);

  const visibleOrder = useMemo(() => {
    const baseOrder =
      Array.isArray(moduleOrder) && moduleOrder.length > 0
        ? moduleOrder
        : DEFAULT_DASHBOARD_ORDER;
    return baseOrder.filter((key) => !hiddenModules.includes(key));
  }, [moduleOrder, hiddenModules]);

  const isCustomLayout = useMemo(() => {
    if (hiddenModules.length > 0) return true;
    return DEFAULT_DASHBOARD_ORDER.some((k, idx) => moduleOrder[idx] !== k);
  }, [hiddenModules, moduleOrder]);

  const handleToggleTask = (id: string) => {
    toggleTask(id);
    touchSyncedAt();
  };

  const handleDragStart = (e: React.DragEvent, key: DashboardCardKey) => {
    setDraggingKey(key);
    e.dataTransfer.setData('text/plain', key);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = () => {
    setDraggingKey(null);
    setDragOverKey(null);
  };

  const handleDragOver = (e: React.DragEvent, targetKey: DashboardCardKey) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverKey !== targetKey) {
      setDragOverKey(targetKey);
    }
  };

  const handleDrop = (e: React.DragEvent, targetKey: DashboardCardKey) => {
    e.preventDefault();
    const fromKey = (e.dataTransfer.getData('text/plain') || draggingKey) as
      | DashboardCardKey
      | null;
    if (fromKey && fromKey !== targetKey) {
      reorderModules(fromKey, targetKey);
      touchSyncedAt();
    }
    setDraggingKey(null);
    setDragOverKey(null);
  };

  const renderCardContent = (key: DashboardCardKey) => {
    const visIdx = visibleOrder.indexOf(key);
    const commonLayoutProps = {
      onHide: () => {
        toggleHideModule(key);
        touchSyncedAt();
      },
      onMovePrev:
        visIdx > 0
          ? () => {
              moveModuleByOffset(key, -1);
              touchSyncedAt();
            }
          : undefined,
      onMoveNext:
        visIdx >= 0 && visIdx < visibleOrder.length - 1
          ? () => {
              moveModuleByOffset(key, 1);
              touchSyncedAt();
            }
          : undefined,
      onResetLayout: isCustomLayout
        ? () => {
            resetDashboardLayout();
            touchSyncedAt();
          }
        : undefined,
    };

    switch (key) {
      case 'work':
        return (
          <WorkModuleCard
            tasks={metrics.checklistTasks}
            projects={metrics.projects}
            onToggleTask={handleToggleTask}
            {...commonLayoutProps}
          />
        );
      case 'study':
        return (
          <StudyModuleCard
            bars={metrics.study7DayBars}
            weeklyStudyHours={metrics.weeklyStudyHours}
            items={metrics.studyItems}
            {...commonLayoutProps}
          />
        );
      case 'life':
        return (
          <LifeModuleCard
            heatmapCells={metrics.heatmapCells}
            todayHealth={metrics.todayHealth}
            {...commonLayoutProps}
          />
        );
      case 'skill':
        return (
          <SkillModuleCard
            skills={metrics.skills}
            topSkill={metrics.topSkill}
            {...commonLayoutProps}
          />
        );
      case 'finance':
        return (
          <FinanceModuleCard
            netWorth={metrics.netWorth}
            monthlyExpense={metrics.monthlyExpense}
            budgetUsedPercent={metrics.budgetUsedPercent}
            expenseByCategory={metrics.expenseByCategory}
            {...commonLayoutProps}
          />
        );
      case 'timeline':
        return (
          <ActivityTimelineCard
            activities={metrics.recentActivities}
            {...commonLayoutProps}
          />
        );
      case 'okr':
        return (
          <OkrModuleCard
            okr={metrics.primaryOkr}
            overallPercent={metrics.primaryOkrPercent}
            hiddenModulesCount={hiddenModules.length}
            onRestoreModules={showAllModules}
            onOpenQuickTask={() => openQuickRecord('task')}
            {...commonLayoutProps}
          />
        );
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Row 1: 4 Equal-Width KPI Cards (Live Computed) */}
      <KpiRow
        taskCompletionRate={metrics.taskCompletionRate}
        completedTodayTasks={metrics.completedTodayTasks}
        totalTodayTasks={metrics.totalTodayTasks}
        weeklyStudyHours={metrics.weeklyStudyHours}
        studyWowPercent={metrics.studyWowPercent}
        monthlyBalance={metrics.monthlyBalance}
        balanceTrend={metrics.balanceTrend}
        habitStreakDays={metrics.habitStreakDays}
      />

      {/* Row 2: V2.0 AI Smart Insight Banner (Rule-based Local Engine) */}
      <AiInsightBanner insightText={metrics.aiInsightText} />

      {/* Custom Layout Status Toolbar (shown when user hides or reorders modules) */}
      {isCustomLayout && (
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 rounded-control bg-surface border border-line text-[12px]">
          <div className="flex flex-wrap items-center gap-2 text-muted">
            <GripVertical className="w-3.5 h-3.5 text-brand" />
            <span>已启用自定义看板布局（拖拽模块卡片可继续排序，偏好自动保存本地）</span>
            {hiddenModules.length > 0 && (
              <span className="inline-flex flex-wrap items-center gap-1 ml-1">
                {hiddenModules.map((hKey) => (
                  <button
                    key={hKey}
                    type="button"
                    onClick={() => {
                      toggleHideModule(hKey);
                      touchSyncedAt();
                    }}
                    className="px-2 py-0.5 rounded-full bg-brand-soft text-brand-deep hover:opacity-90 font-medium inline-flex items-center gap-1"
                  >
                    <Eye className="w-3 h-3" />
                    恢复「{CARD_LABEL_MAP[hKey]}」
                  </button>
                ))}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              resetDashboardLayout();
              touchSyncedAt();
            }}
            className="text-brand-deep font-medium hover:underline inline-flex items-center gap-1 shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            恢复默认布局
          </button>
        </div>
      )}

      {/* Draggable & Hideable 12-Column Overview Modules Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {visibleOrder.map((key) => {
          const isDragging = draggingKey === key;
          const isOver = dragOverKey === key && draggingKey !== key;
          return (
            <div
              key={key}
              draggable
              data-overview-card={key}
              onDragStart={(e) => handleDragStart(e, key)}
              onDragEnd={handleDragEnd}
              onDragOver={(e) => handleDragOver(e, key)}
              onDragLeave={() => {
                if (dragOverKey === key) setDragOverKey(null);
              }}
              onDrop={(e) => handleDrop(e, key)}
              className={`${CARD_SPAN_MAP[key]} rounded-card transition-all ${
                isDragging ? 'opacity-45 scale-[0.99]' : ''
              } ${isOver ? 'ring-2 ring-brand ring-offset-2 ring-offset-canvas' : ''}`}
            >
              {renderCardContent(key)}
            </div>
          );
        })}
      </div>

      {/* V2.0 First-Visit Release Onboarding Card */}
      <OnboardingBubble />
    </div>
  );
};
