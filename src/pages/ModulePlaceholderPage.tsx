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
    changelog: '当前运行版本：LifeOS（所有记录保存在本地设备）',
    other: '已接入本地持久化存储，数据安全保存在当前浏览器',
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
          模块视图即将上线
        </div>
        <p className="text-[13px] text-muted leading-6 max-w-2xl">
          {statSummaryMap[summaryKey]}。您现在可通过顶部「+ 快速记录」录入数据，并在总览控制台实时查看统计变化。
        </p>
      </section>
    </div>
  );
};
