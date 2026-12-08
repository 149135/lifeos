import React, { useState } from 'react';
import { Edit3, PlusCircle } from 'lucide-react';
import { ModalDialog } from '../common/ModalDialog';
import { useTaskStore, useUIStore } from '../../store';
import type { ModuleKey, OkrObjective } from '../../types/lifeos';
import { ModuleCardHeader } from './ModuleCardHeader';

export interface OkrModuleCardProps {
  readonly okr: OkrObjective | null;
  readonly overallPercent: number;
  readonly hiddenModulesCount: number;
  readonly onRestoreModules: () => void;
  readonly onOpenQuickTask: () => void;
  readonly onHide?: () => void;
  readonly onMovePrev?: () => void;
  readonly onMoveNext?: () => void;
  readonly onResetLayout?: () => void;
}

const MODULE_BAR_MAP: Record<ModuleKey, string> = {
  life: 'bg-module-life',
  work: 'bg-module-work',
  study: 'bg-module-study',
  skill: 'bg-module-skill',
  finance: 'bg-module-finance',
};

export const OkrModuleCard: React.FC<OkrModuleCardProps> = ({
  okr,
  overallPercent,
  hiddenModulesCount,
  onRestoreModules,
  onOpenQuickTask,
  onHide,
  onMovePrev,
  onMoveNext,
  onResetLayout,
}) => {
  const updateOkr = useTaskStore((s) => s.updateOkr);
  const updateKrProgress = useTaskStore((s) => s.updateKrProgress);
  const touchSyncedAt = useUIStore((s) => s.touchSyncedAt);

  const [editOpen, setEditOpen] = useState(false);
  const [titleDraft, setTitleDraft] = useState(okr?.title || '');
  const [krDrafts, setKrDrafts] = useState<Record<string, number>>({});

  const openEditModal = () => {
    if (!okr) return;
    setTitleDraft(okr.title);
    const map: Record<string, number> = {};
    okr.keyResults.forEach((kr) => {
      map[kr.id] = kr.current;
    });
    setKrDrafts(map);
    setEditOpen(true);
  };

  const handleSaveOkr = (e: React.FormEvent) => {
    e.preventDefault();
    if (!okr) return;
    if (titleDraft.trim() && titleDraft.trim() !== okr.title) {
      updateOkr(okr.id, { title: titleDraft.trim() });
    }
    okr.keyResults.forEach((kr) => {
      const nextVal = krDrafts[kr.id];
      if (typeof nextVal === 'number' && nextVal !== kr.current) {
        updateKrProgress(okr.id, kr.id, nextVal);
      }
    });
    touchSyncedAt();
    setEditOpen(false);
  };

  return (
    <section className="h-full bg-surface border border-line rounded-card p-5 shadow-card flex flex-col justify-between gap-4">
      <div>
        <ModuleCardHeader
          title="目标 OKR"
          to="/goals"
          cardKey="okr"
          dotColorClass="bg-module-work"
          onHide={onHide}
          onMovePrev={onMovePrev}
          onMoveNext={onMoveNext}
          onResetLayout={onResetLayout}
          extraAction={
            okr ? (
              <button
                type="button"
                onClick={openEditModal}
                aria-label="编辑目标 OKR 进度"
                title="调整 OKR 进度"
                className="w-7 h-7 rounded-control flex items-center justify-center text-muted hover:text-brand-deep hover:bg-subtle transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5 stroke-[1.75]" />
              </button>
            ) : null
          }
        />

        {okr && (
          <div className="flex flex-col gap-4">
            {/* Objective Summary Box */}
            <div
              onClick={openEditModal}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && openEditModal()}
              className="bg-canvas border border-line hover:border-brand/40 rounded-control p-3.5 cursor-pointer transition-colors"
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-tag bg-brand-tint text-brand-tint-text">
                  {okr.code} · {okr.period}
                </span>
                <span className="text-[13px] font-bold text-ink tabular-num">
                  {overallPercent}%
                </span>
              </div>
              <p className="text-[13px] font-semibold text-ink leading-5 mb-2.5">
                {okr.title}
              </p>
              <div className="w-full h-1.5 bg-track rounded-full overflow-hidden">
                <div
                  className="h-full bg-brand rounded-full transition-all"
                  style={{ width: `${overallPercent}%` }}
                />
              </div>
            </div>

            {/* 3 Key Results */}
            <div className="flex flex-col gap-3">
              {okr.keyResults.map((kr) => {
                const pct = Math.min(
                  100,
                  Math.round((kr.current / Math.max(1, kr.target)) * 100),
                );
                return (
                  <div
                    key={kr.id}
                    onClick={openEditModal}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && openEditModal()}
                    className="flex flex-col gap-1.5 cursor-pointer group"
                  >
                    <div className="flex items-center justify-between gap-2 text-[12px]">
                      <span className="text-ink group-hover:text-brand-deep transition-colors truncate">
                        <strong className="font-semibold text-muted mr-1">
                          {kr.code}
                        </strong>
                        {kr.title}
                      </span>
                      <span className="text-muted tabular-num shrink-0">
                        {kr.unit === '%' ? `${pct}%` : `${kr.current}/${kr.target} · ${pct}%`}
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-track rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${MODULE_BAR_MAP[kr.moduleColor]}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Extensible Dashed Placeholder Card */}
      <button
        type="button"
        onClick={hiddenModulesCount > 0 ? onRestoreModules : onOpenQuickTask}
        className="w-full border-2 border-dashed border-dashed-line hover:border-brand rounded-card py-3.5 px-4 flex items-center justify-center gap-2 text-[13px] font-medium text-muted hover:text-brand-deep transition-colors"
      >
        <PlusCircle className="w-4 h-4 stroke-[1.75]" />
        <span>
          {hiddenModulesCount > 0
            ? `恢复已隐藏的 ${hiddenModulesCount} 个模块`
            : '+ 添加模块'}
        </span>
      </button>

      {/* Inline OKR Progress Modal */}
      {okr && (
        <ModalDialog
          open={editOpen}
          title="调整年度目标 OKR 进度"
          subtitle="更新关键结果数值后，总达成率立即重算并持久保存本地"
          onClose={() => setEditOpen(false)}
          maxWidthClass="max-w-md"
        >
          <form onSubmit={handleSaveOkr} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              {okr.code} · {okr.period}
              <input
                type="text"
                required
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
              />
            </label>

            <div className="flex flex-col gap-3.5">
              {okr.keyResults.map((kr) => {
                const val = krDrafts[kr.id] ?? kr.current;
                const pct = Math.min(100, Math.round((val / Math.max(1, kr.target)) * 100));
                return (
                  <div key={kr.id} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2 text-[12px]">
                      <span className="font-medium text-ink truncate">
                        {kr.code} · {kr.title}
                      </span>
                      <span className="font-semibold text-brand-deep tabular-num shrink-0">
                        {val} / {kr.target} {kr.unit === '%' ? '%' : kr.unit} ({pct}%)
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={kr.target}
                      step={1}
                      value={val}
                      onChange={(e) =>
                        setKrDrafts((prev) => ({ ...prev, [kr.id]: Number(e.target.value) }))
                      }
                      className="w-full accent-brand cursor-pointer"
                    />
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="h-9 px-4 rounded-control border border-line text-[13px] text-muted hover:text-ink hover:bg-subtle"
              >
                取消
              </button>
              <button
                type="submit"
                className="h-9 px-4 rounded-control bg-brand text-white text-[13px] font-medium hover:opacity-95"
              >
                保存 OKR
              </button>
            </div>
          </form>
        </ModalDialog>
      )}
    </section>
  );
};
