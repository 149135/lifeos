import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Flag,
  Plus,
  Search,
  Target,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { ModalDialog } from '../components/common/ModalDialog';
import { useTaskStore, useUIStore } from '../store';
import type { ModuleKey, OkrKeyResult, OkrObjective } from '../types/lifeos';

const MODULE_OPTIONS: ReadonlyArray<{ key: ModuleKey; label: string; barClass: string }> = [
  { key: 'work', label: '工作', barClass: 'bg-module-work' },
  { key: 'study', label: '学习', barClass: 'bg-module-study' },
  { key: 'life', label: '生活', barClass: 'bg-module-life' },
  { key: 'skill', label: '能力', barClass: 'bg-module-skill' },
  { key: 'finance', label: '理财', barClass: 'bg-module-finance' },
];

const MODULE_BAR_MAP: Record<ModuleKey, string> = {
  life: 'bg-module-life',
  work: 'bg-module-work',
  study: 'bg-module-study',
  skill: 'bg-module-skill',
  finance: 'bg-module-finance',
};

function calcOkrPercent(okr: OkrObjective): number {
  if (okr.keyResults.length === 0) return 0;
  const total = okr.keyResults.reduce(
    (sum, kr) => sum + Math.min(100, (kr.current / Math.max(1, kr.target)) * 100),
    0,
  );
  return Math.round(total / okr.keyResults.length);
}

export const GoalsPage: React.FC = () => {
  const okrs = useTaskStore((s) => s.okrs);
  const addOkr = useTaskStore((s) => s.addOkr);
  const updateOkr = useTaskStore((s) => s.updateOkr);
  const deleteOkr = useTaskStore((s) => s.deleteOkr);
  const addKeyResult = useTaskStore((s) => s.addKeyResult);
  const updateKeyResult = useTaskStore((s) => s.updateKeyResult);
  const updateKrProgress = useTaskStore((s) => s.updateKrProgress);
  const deleteKeyResult = useTaskStore((s) => s.deleteKeyResult);
  const touchSyncedAt = useUIStore((s) => s.touchSyncedAt);

  // Filters
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'done'>('all');
  const [query, setQuery] = useState('');

  // Objective modal
  const [okrModalOpen, setOkrModalOpen] = useState(false);
  const [editingOkr, setEditingOkr] = useState<OkrObjective | null>(null);
  const [oCode, setOCode] = useState('');
  const [oPeriod, setOPeriod] = useState('2026 年度目标');
  const [oTitle, setOTitle] = useState('');

  // KR modal
  const [krModalOpen, setKrModalOpen] = useState(false);
  const [targetOkrId, setTargetOkrId] = useState('');
  const [editingKr, setEditingKr] = useState<OkrKeyResult | null>(null);
  const [krTitle, setKrTitle] = useState('');
  const [krCurrent, setKrCurrent] = useState('0');
  const [krTarget, setKrTarget] = useState('100');
  const [krUnit, setKrUnit] = useState('%');
  const [krModule, setKrModule] = useState<ModuleKey>('work');

  const { totalKrs, completedKrs, avgProgress } = useMemo(() => {
    const allKrs = okrs.flatMap((o) => o.keyResults);
    const doneCount = allKrs.filter((kr) => kr.current >= kr.target).length;
    const avg =
      okrs.length > 0
        ? Math.round(okrs.reduce((sum, o) => sum + calcOkrPercent(o), 0) / okrs.length)
        : 0;
    return { totalKrs: allKrs.length, completedKrs: doneCount, avgProgress: avg };
  }, [okrs]);

  const filteredOkrs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return okrs.filter((okr) => {
      const pct = calcOkrPercent(okr);
      if (statusFilter === 'active' && pct >= 100) return false;
      if (statusFilter === 'done' && pct < 100) return false;
      if (q) {
        return (
          okr.title.toLowerCase().includes(q) ||
          okr.period.toLowerCase().includes(q) ||
          okr.keyResults.some((kr) => kr.title.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [okrs, statusFilter, query]);

  const openNewOkrModal = () => {
    setEditingOkr(null);
    setOCode(`O${okrs.length + 1}`);
    setOPeriod('2026 年度目标');
    setOTitle('');
    setOkrModalOpen(true);
  };

  const openEditOkrModal = (okr: OkrObjective) => {
    setEditingOkr(okr);
    setOCode(okr.code);
    setOPeriod(okr.period);
    setOTitle(okr.title);
    setOkrModalOpen(true);
  };

  const handleSaveOkr = (e: React.FormEvent) => {
    e.preventDefault();
    if (!oTitle.trim()) return;
    if (editingOkr) {
      updateOkr(editingOkr.id, {
        code: oCode.trim() || editingOkr.code,
        period: oPeriod.trim() || '2026 年度目标',
        title: oTitle.trim(),
      });
    } else {
      addOkr({
        code: oCode,
        period: oPeriod,
        title: oTitle,
      });
    }
    touchSyncedAt();
    setOkrModalOpen(false);
  };

  const openNewKrModal = (okrId: string) => {
    setTargetOkrId(okrId);
    setEditingKr(null);
    setKrTitle('');
    setKrCurrent('0');
    setKrTarget('100');
    setKrUnit('%');
    setKrModule('work');
    setKrModalOpen(true);
  };

  const openEditKrModal = (okrId: string, kr: OkrKeyResult) => {
    setTargetOkrId(okrId);
    setEditingKr(kr);
    setKrTitle(kr.title);
    setKrCurrent(String(kr.current));
    setKrTarget(String(kr.target));
    setKrUnit(kr.unit);
    setKrModule(kr.moduleColor);
    setKrModalOpen(true);
  };

  const handleSaveKr = (e: React.FormEvent) => {
    e.preventDefault();
    if (!krTitle.trim() || !targetOkrId) return;
    if (editingKr) {
      updateKeyResult(targetOkrId, editingKr.id, {
        title: krTitle.trim(),
        current: Number(krCurrent) || 0,
        target: Math.max(1, Number(krTarget) || 100),
        unit: krUnit.trim() || '%',
        moduleColor: krModule,
      });
    } else {
      addKeyResult(targetOkrId, {
        title: krTitle,
        current: Number(krCurrent) || 0,
        target: Math.max(1, Number(krTarget) || 100),
        unit: krUnit,
        moduleColor: krModule,
      });
    }
    touchSyncedAt();
    setKrModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-module-work shrink-0" />
            <h1 className="text-[22px] leading-7 font-bold text-ink">目标计划 (OKR)</h1>
          </div>
          <p className="text-[13px] text-muted mt-1">
            管理年度与季度目标、拆解可量化关键结果（KR），与总览页 OKR 模块实时同步
          </p>
        </div>

        <button
          type="button"
          onClick={openNewOkrModal}
          className="h-9 px-4 rounded-control bg-brand hover:opacity-95 text-white text-[13px] font-medium inline-flex items-center gap-1.5 transition-opacity whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[2]" />
          <span>新建目标</span>
        </button>
      </div>

      {/* KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-surface border border-line rounded-card p-4 shadow-card">
          <div className="flex items-center justify-between text-[12px] text-muted">
            <span>追踪目标数</span>
            <Flag className="w-4 h-4 text-module-work" />
          </div>
          <div className="text-[26px] font-bold text-ink mt-1.5 tabular-num">
            {okrs.length} <span className="text-[13px] font-normal text-muted">项</span>
          </div>
        </div>
        <div className="bg-surface border border-line rounded-card p-4 shadow-card">
          <div className="flex items-center justify-between text-[12px] text-muted">
            <span>关键结果达成</span>
            <CheckCircle2 className="w-4 h-4 text-status-success" />
          </div>
          <div className="text-[26px] font-bold text-ink mt-1.5 tabular-num">
            {completedKrs} / {totalKrs}
          </div>
        </div>
        <div className="bg-surface border border-line rounded-card p-4 shadow-card">
          <div className="flex items-center justify-between text-[12px] text-muted">
            <span>平均总进度</span>
            <TrendingUp className="w-4 h-4 text-brand" />
          </div>
          <div className="text-[26px] font-bold text-brand mt-1.5 tabular-num">
            {avgProgress}%
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-control bg-surface border border-line p-0.5 text-[12px]">
          {(
            [
              { key: 'all', label: '全部目标' },
              { key: 'active', label: '推进中' },
              { key: 'done', label: '已达成' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`px-3 py-1 rounded-[6px] transition-colors ${
                statusFilter === tab.key
                  ? 'bg-brand-soft text-brand-deep font-medium'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索目标或关键结果..."
            className="h-8 w-full pl-8 pr-3 rounded-control bg-surface border border-line text-[12px] text-ink placeholder:text-muted focus:outline-none focus:border-brand"
          />
        </div>
      </div>

      {/* OKR Cards */}
      {filteredOkrs.length === 0 ? (
        <div className="py-12 text-center text-[13px] text-muted bg-surface border border-line rounded-card">
          当前筛选下暂无目标计划，点击右上角「+ 新建目标」规划年度或季度 OKR。
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {filteredOkrs.map((okr) => {
            const pct = calcOkrPercent(okr);
            return (
              <section
                key={okr.id}
                className="bg-surface border border-line rounded-card p-5 shadow-card flex flex-col gap-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-col gap-1.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-tag bg-brand-tint text-brand-tint-text">
                        {okr.code} · {okr.period}
                      </span>
                      <span className="text-[13px] font-bold text-brand-deep tabular-num">
                        总进度 {pct}%
                      </span>
                    </div>
                    <h2 className="text-[17px] font-semibold text-ink">{okr.title}</h2>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => openNewKrModal(okr.id)}
                      className="h-8 px-3 rounded-control bg-brand-soft text-brand-deep hover:opacity-90 text-[12px] font-medium inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>添加 KR</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditOkrModal(okr)}
                      aria-label={`编辑目标 ${okr.title}`}
                      className="p-1.5 rounded-control text-muted hover:text-ink hover:bg-subtle"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteOkr(okr.id);
                        touchSyncedAt();
                      }}
                      aria-label={`删除目标 ${okr.title}`}
                      className="p-1.5 rounded-control text-muted hover:text-status-danger hover:bg-subtle"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Overall progress bar */}
                <div className="w-full h-2 bg-track rounded-full overflow-hidden">
                  <div
                    className="h-full bg-brand rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                {/* Key Results list */}
                {okr.keyResults.length === 0 ? (
                  <div className="py-6 text-center text-[12px] text-muted bg-canvas border border-dashed border-line rounded-control">
                    暂未拆解关键结果，点击「+ 添加 KR」设置量化指标
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {okr.keyResults.map((kr) => {
                      const krPct = Math.min(
                        100,
                        Math.round((kr.current / Math.max(1, kr.target)) * 100),
                      );
                      return (
                        <div
                          key={kr.id}
                          className="p-3.5 rounded-control bg-canvas border border-line flex flex-col gap-2"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <Target className="w-4 h-4 text-muted shrink-0" />
                              <span className="text-[13px] font-medium text-ink">
                                <strong className="text-muted mr-1.5">{kr.code}</strong>
                                {kr.title}
                              </span>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-[12px] font-semibold text-ink tabular-num">
                                {kr.unit === '%'
                                  ? `${krPct}%`
                                  : `${kr.current} / ${kr.target} ${kr.unit} (${krPct}%)`}
                              </span>
                              <button
                                type="button"
                                onClick={() => openEditKrModal(okr.id, kr)}
                                aria-label={`编辑关键结果 ${kr.title}`}
                                className="p-1 rounded text-muted hover:text-ink hover:bg-surface"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  deleteKeyResult(okr.id, kr.id);
                                  touchSyncedAt();
                                }}
                                aria-label={`删除关键结果 ${kr.title}`}
                                className="p-1 rounded text-muted hover:text-status-danger hover:bg-surface"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <div className="flex-1 h-2 bg-track rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${MODULE_BAR_MAP[kr.moduleColor]}`}
                                style={{ width: `${krPct}%` }}
                              />
                            </div>
                            <input
                              type="range"
                              aria-label={`调整 ${kr.title} 进度`}
                              min={0}
                              max={kr.target}
                              value={kr.current}
                              onChange={(e) => {
                                updateKrProgress(okr.id, kr.id, Number(e.target.value));
                                touchSyncedAt();
                              }}
                              className="w-28 sm:w-36 accent-brand cursor-pointer"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* Modal: Create / Edit Objective */}
      <ModalDialog
        open={okrModalOpen}
        title={editingOkr ? '编辑目标' : '新建目标 (Objective)'}
        subtitle="第一个目标将自动在总览控制台 OKR 模块中展示"
        onClose={() => setOkrModalOpen(false)}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSaveOkr} className="flex flex-col gap-4">
          <div className="grid grid-cols-3 gap-3">
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              编号
              <input
                type="text"
                value={oCode}
                onChange={(e) => setOCode(e.target.value)}
                placeholder="O1"
                className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted col-span-2">
              目标周期
              <input
                type="text"
                required
                value={oPeriod}
                onChange={(e) => setOPeriod(e.target.value)}
                placeholder="例如：2026 年度目标 / Q4 冲刺"
                className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
            目标描述
            <input
              type="text"
              required
              autoFocus
              value={oTitle}
              onChange={(e) => setOTitle(e.target.value)}
              placeholder="例如：完成个人知识系统与核心技术栈跃迁"
              className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
            />
          </label>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setOkrModalOpen(false)}
              className="h-9 px-4 rounded-control border border-line text-[13px] text-muted hover:text-ink hover:bg-subtle"
            >
              取消
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-control bg-brand text-white text-[13px] font-medium hover:opacity-95"
            >
              {editingOkr ? '保存目标' : '创建目标'}
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Modal: Create / Edit Key Result */}
      <ModalDialog
        open={krModalOpen}
        title={editingKr ? '编辑关键结果 (KR)' : '添加关键结果 (KR)'}
        onClose={() => setKrModalOpen(false)}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSaveKr} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
            关键结果描述
            <input
              type="text"
              required
              autoFocus
              value={krTitle}
              onChange={(e) => setKrTitle(e.target.value)}
              placeholder="例如：全年精读 24 本专业书籍并沉淀笔记"
              className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
            />
          </label>
          <div className="grid grid-cols-3 gap-3">
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              当前值
              <input
                type="number"
                min="0"
                value={krCurrent}
                onChange={(e) => setKrCurrent(e.target.value)}
                className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink tabular-num focus:outline-none focus:border-brand"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              目标值
              <input
                type="number"
                min="1"
                required
                value={krTarget}
                onChange={(e) => setKrTarget(e.target.value)}
                className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink tabular-num focus:outline-none focus:border-brand"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              单位
              <input
                type="text"
                value={krUnit}
                onChange={(e) => setKrUnit(e.target.value)}
                placeholder="% / 本 / 次"
                className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
            所属领域颜色
            <select
              value={krModule}
              onChange={(e) => setKrModule(e.target.value as ModuleKey)}
              className="h-9 px-2.5 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
            >
              {MODULE_OPTIONS.map((m) => (
                <option key={m.key} value={m.key}>
                  {m.label}
                </option>
              ))}
            </select>
          </label>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setKrModalOpen(false)}
              className="h-9 px-4 rounded-control border border-line text-[13px] text-muted hover:text-ink hover:bg-subtle"
            >
              取消
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-control bg-brand text-white text-[13px] font-medium hover:opacity-95"
            >
              {editingKr ? '保存 KR' : '添加 KR'}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
};
