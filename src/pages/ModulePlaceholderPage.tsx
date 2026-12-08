import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Plus } from 'lucide-react';
import {
  useFinanceStore,
  useHabitStore,
  useSkillStore,
  useStudyStore,
  useTaskStore,
  useUIStore,
} from '../store';
import type { QuickRecordTab } from '../types/lifeos';

export interface ModulePlaceholderPageProps {
  readonly title: string;
  readonly subtitle: string;
  readonly badgeText: string;
  readonly dotColorClass: string;
  readonly quickTab?: QuickRecordTab;
  readonly summaryKey:
    | 'life'
    | 'work'
    | 'study'
    | 'skill'
    | 'finance'
    | 'changelog'
    | 'other';
}

export const ModulePlaceholderPage: React.FC<ModulePlaceholderPageProps> = ({
  title,
  subtitle,
  badgeText,
  dotColorClass,
  quickTab = 'task',
  summaryKey,
}) => {
  const openQuickRecord = useUIStore((s) => s.openQuickRecord);
  const taskCount = useTaskStore((s) => s.tasks.length);
  const studyCount = useStudyStore((s) => s.logs.length);
  const habitCount = useHabitStore((s) => s.habits.length);
  const journalCount = useHabitStore((s) => s.journals.length);
  const skillCount = useSkillStore((s) => s.dimensions.length);
  const txCount = useFinanceStore((s) => s.transactions.length);

  const statSummaryMap: Record<ModulePlaceholderPageProps['summaryKey'], string> = {
    life: `当前已追踪 ${habitCount} 项日常习惯、${journalCount} 篇随笔记录`,
    work: `当前本地数据层已存储 ${taskCount} 条工作任务与进行中项目`,
    study: `当前本地数据层已记录 ${studyCount} 条学习打卡记录`,
    skill: `当前已追踪 ${skillCount} 个核心能力维度评分`,
    finance: `当前本地数据层已存储 ${txCount} 条收支流水记录`,
    changelog: '当前运行版本：LifeOS v2.0（已完成设计系统与本地持久化底座）',
    other: '已接入全局本地持久化存储（Zustand persist · schemaVersion v2）',
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className={`w-3 h-3 rounded-full ${dotColorClass}`} />
            <h1 className="text-[22px] font-bold text-ink">{title}</h1>
            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-brand-tint text-brand-tint-text">
              {badgeText}
            </span>
          </div>
          <p className="text-[13px] text-muted mt-1">{subtitle}</p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            to="/"
            className="h-9 px-3.5 rounded-control bg-surface border border-line text-[13px] font-medium text-ink hover:bg-subtle inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4 stroke-[1.5]" />
            <span>返回总览</span>
          </Link>
          <button
            type="button"
            onClick={() => openQuickRecord(quickTab)}
            className="h-9 px-4 rounded-control bg-brand hover:opacity-95 text-white text-[13px] font-medium inline-flex items-center gap-1.5 transition-opacity whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2]" />
            <span>快速新增记录</span>
          </button>
        </div>
      </div>

      <section className="bg-surface border border-line rounded-card p-8 shadow-card flex flex-col items-start gap-4">
        <div className="text-[15px] font-semibold text-ink">
          模块详情页占位（下一阶段按 Stitch 高保真稿逐步接入）
        </div>
        <p className="text-[13px] text-muted leading-6 max-w-2xl">
          当前已完成全局导航路由、DESIGN.md 主题体系以及 Zustand 本地持久化数据层接入。
          {statSummaryMap[summaryKey]}。您现在已可通过顶部「+ 快速记录」录入数据，并在总览控制台实时查看统计变化。
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full pt-2">
          <div className="bg-canvas border border-line rounded-control p-4">
            <div className="text-[12px] text-muted">路由状态</div>
            <div className="text-[14px] font-semibold text-status-success mt-1">
              已打通并高亮当前导航
            </div>
          </div>
          <div className="bg-canvas border border-line rounded-control p-4">
            <div className="text-[12px] text-muted">本地数据层</div>
            <div className="text-[14px] font-semibold text-ink mt-1">
              Zustand Persist · v2 Schema
            </div>
          </div>
          <div className="bg-canvas border border-line rounded-control p-4">
            <div className="text-[12px] text-muted">Stitch 设计参照</div>
            <div className="text-[14px] font-semibold text-brand-deep mt-1">
              .stitch/designs/ 已就绪
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
