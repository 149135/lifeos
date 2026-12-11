import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCheck,
  Edit3,
  Flame,
  Plus,
  Search,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { ModalDialog } from '../components/common/ModalDialog';
import { useHabitStore, useUIStore } from '../store';
import type { HabitItem } from '../types/lifeos';
import {
  getShanghaiCurrentWeekDates,
  getShanghaiDateISO,
  getShanghaiOffsetDateISO,
} from '../utils/dateTime';
import { calcHabitStreak, calcOverallHabitStreak } from '../utils/habitStats';

export const HabitsPage: React.FC = () => {
  const habits = useHabitStore((s) => s.habits);
  const toggleHabitDate = useHabitStore((s) => s.toggleHabitDate);
  const addHabit = useHabitStore((s) => s.addHabit);
  const updateHabit = useHabitStore((s) => s.updateHabit);
  const deleteHabit = useHabitStore((s) => s.deleteHabit);
  const touchSyncedAt = useUIStore((s) => s.touchSyncedAt);

  const todayISO = useMemo(() => getShanghaiDateISO(), []);
  const weekDays = useMemo(() => getShanghaiCurrentWeekDates(), []);

  // Filters
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'done'>('all');
  const [query, setQuery] = useState('');

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<HabitItem | null>(null);
  const [nameInput, setNameInput] = useState('');

  const { todayDoneCount, overallStreak, weeklyRate, heatmapCells } = useMemo(() => {
    const doneToday = habits.filter((h) => h.completedDates.includes(todayISO)).length;
    const streak = calcOverallHabitStreak(habits);

    const eligibleWeekDays = weekDays.filter((wd) => wd.iso <= todayISO);
    const totalSlots = habits.length * Math.max(1, eligibleWeekDays.length);
    let checkedSlots = 0;
    const dateCounts = new Map<string, number>();

    habits.forEach((h) => {
      const set = new Set(h.completedDates);
      eligibleWeekDays.forEach((wd) => {
        if (set.has(wd.iso)) checkedSlots += 1;
      });
      h.completedDates.forEach((d) => {
        if (d <= todayISO) {
          dateCounts.set(d, (dateCounts.get(d) || 0) + 1);
        }
      });
    });

    const totalHabits = Math.max(1, habits.length);
    const cells = Array.from({ length: 84 }, (_, idx) => {
      const iso = getShanghaiOffsetDateISO(83 - idx);
      const count = dateCounts.get(iso) || 0;
      const ratio = count / totalHabits;
      let intensity: 0 | 1 | 2 | 3 | 4 = 0;
      if (ratio >= 0.85) intensity = 4;
      else if (ratio >= 0.6) intensity = 3;
      else if (ratio >= 0.35) intensity = 2;
      else if (count > 0) intensity = 1;
      return { date: iso, count, intensity };
    });

    return {
      todayDoneCount: doneToday,
      overallStreak: streak,
      weeklyRate: totalSlots > 0 ? Math.round((checkedSlots / totalSlots) * 100) : 0,
      heatmapCells: cells,
    };
  }, [habits, todayISO, weekDays]);

  const filteredHabits = useMemo(() => {
    const q = query.trim().toLowerCase();
    return habits.filter((h) => {
      const doneToday = h.completedDates.includes(todayISO);
      if (statusFilter === 'pending' && doneToday) return false;
      if (statusFilter === 'done' && !doneToday) return false;
      if (q && !h.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [habits, statusFilter, query, todayISO]);

  const openNewModal = () => {
    setEditingHabit(null);
    setNameInput('');
    setModalOpen(true);
  };

  const openEditModal = (habit: HabitItem) => {
    setEditingHabit(habit);
    setNameInput(habit.name);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    if (editingHabit) {
      updateHabit(editingHabit.id, nameInput);
    } else {
      addHabit(nameInput);
    }
    touchSyncedAt();
    setModalOpen(false);
  };

  const getHeatClass = (intensity: 0 | 1 | 2 | 3 | 4) => {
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
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-module-life shrink-0" />
            <h1 className="text-[22px] leading-7 font-bold text-ink">习惯打卡</h1>
          </div>
          <p className="text-[13px] text-muted mt-1">
            管理每日微习惯，实时追踪连续天数与近 12 周打卡密度，与生活页及总览页联动
          </p>
        </div>

        <button
          type="button"
          onClick={openNewModal}
          className="h-9 px-4 rounded-control bg-brand hover:opacity-95 text-white text-[13px] font-medium inline-flex items-center gap-1.5 transition-opacity whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[2]" />
          <span>新增习惯</span>
        </button>
      </div>

      {/* KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-surface border border-line rounded-card p-4 shadow-card">
          <div className="flex items-center justify-between text-[12px] text-muted">
            <span>今日已完成</span>
            <CheckCheck className="w-4 h-4 text-module-life" />
          </div>
          <div className="text-[26px] font-bold text-ink mt-1.5 tabular-num">
            {todayDoneCount} / {habits.length}
          </div>
        </div>
        <div className="bg-surface border border-line rounded-card p-4 shadow-card">
          <div className="flex items-center justify-between text-[12px] text-muted">
            <span>当前连续打卡</span>
            <Flame className="w-4 h-4 text-module-skill" />
          </div>
          <div className="text-[26px] font-bold text-module-skill mt-1.5 tabular-num">
            {overallStreak} <span className="text-[13px] font-normal text-muted">天</span>
          </div>
        </div>
        <div className="bg-surface border border-line rounded-card p-4 shadow-card">
          <div className="flex items-center justify-between text-[12px] text-muted">
            <span>本周达成率</span>
            <TrendingUp className="w-4 h-4 text-brand" />
          </div>
          <div className="text-[26px] font-bold text-ink mt-1.5 tabular-num">
            {weeklyRate}%
          </div>
        </div>
      </section>

      {/* Weekly Interactive Check-in Matrix */}
      <section className="bg-surface border border-line rounded-card p-5 shadow-card flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-control bg-subtle p-0.5 text-[12px]">
            {(
              [
                { key: 'all', label: '全部习惯' },
                { key: 'pending', label: '今日待打卡' },
                { key: 'done', label: '今日已完成' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`px-3 py-1 rounded-[6px] transition-colors ${
                  statusFilter === tab.key
                    ? 'bg-surface text-ink font-medium shadow-sm'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-56">
            <Search className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="筛选习惯名称..."
              className="h-8 w-full pl-8 pr-3 rounded-control bg-canvas border border-line text-[12px] text-ink placeholder:text-muted focus:outline-none focus:border-brand"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] border-collapse">
            <thead>
              <tr className="border-b border-line text-[12px] text-muted">
                <th className="text-left font-medium py-2.5 pr-3">习惯名称</th>
                {weekDays.map((wd) => {
                  const isToday = wd.iso === todayISO;
                  const isFuture = wd.iso > todayISO;
                  return (
                    <th
                      key={wd.iso}
                      className={`text-center font-medium py-2.5 w-11 ${
                        isToday
                          ? 'text-brand-deep font-semibold'
                          : isFuture
                            ? 'text-muted/50'
                            : ''
                      }`}
                    >
                      {wd.label}
                    </th>
                  );
                })}
                <th className="text-right font-medium py-2.5 pl-2 w-16">连续</th>
                <th className="text-right font-medium py-2.5 pl-2 w-20">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filteredHabits.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-10 text-center text-[13px] text-muted">
                    当前筛选下暂无习惯，点击右上角「+ 新增习惯」开始记录。
                  </td>
                </tr>
              ) : (
                filteredHabits.map((habit) => {
                  const streak = calcHabitStreak(habit.completedDates);
                  const dateSet = new Set(habit.completedDates);
                  return (
                    <tr key={habit.id} className="hover:bg-canvas/60 transition-colors">
                      <td className="py-3 pr-3 text-[13px] font-medium text-ink">
                        {habit.name}
                      </td>
                      {weekDays.map((wd) => {
                        const isFuture = wd.iso > todayISO;
                        const checked = !isFuture && dateSet.has(wd.iso);
                        return (
                          <td key={wd.iso} className="py-3 text-center">
                            <button
                              type="button"
                              disabled={isFuture}
                              title={
                                isFuture
                                  ? `${wd.iso} 为未来日期，暂不可打卡`
                                  : `${wd.iso} ${checked ? '已打卡（点击取消）' : '点击打卡'}`
                              }
                              aria-label={`${habit.name} ${wd.iso} ${
                                isFuture ? '未来不可打卡' : checked ? '取消打卡' : '打卡'
                              }`}
                              onClick={() => {
                                if (isFuture) return;
                                toggleHabitDate(habit.id, wd.iso);
                                touchSyncedAt();
                              }}
                              className={`w-7 h-7 rounded-full inline-flex items-center justify-center transition-all ${
                                isFuture
                                  ? 'bg-subtle border border-line/60 text-transparent opacity-40 cursor-not-allowed'
                                  : checked
                                    ? 'bg-module-life text-white shadow-sm hover:opacity-90'
                                    : 'bg-canvas border border-line text-transparent hover:border-module-life hover:text-module-life/50'
                              }`}
                            >
                              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                            </button>
                          </td>
                        );
                      })}
                      <td className="py-3 pl-2 text-right text-[13px] font-semibold text-module-life tabular-num">
                        {streak}天
                      </td>
                      <td className="py-3 pl-2 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(habit)}
                            aria-label={`编辑习惯 ${habit.name}`}
                            className="p-1.5 rounded-md text-muted hover:text-ink hover:bg-subtle"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              deleteHabit(habit.id);
                              touchSyncedAt();
                            }}
                            aria-label={`删除习惯 ${habit.name}`}
                            className="p-1.5 rounded-md text-muted hover:text-status-danger hover:bg-subtle"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* 12-Week Overview Heatmap */}
      <section className="bg-surface border border-line rounded-card p-5 shadow-card flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-[15px] font-semibold text-ink">近 12 周打卡热力图</h2>
            <p className="text-[12px] text-muted mt-0.5">汇总全部日常习惯的每日完成密度</p>
          </div>
          <span className="flex items-center gap-1 text-[11px] text-muted">
            <span>少</span>
            <span className="w-3 h-3 rounded-[2px] bg-heatmap-empty" />
            <span className="w-3 h-3 rounded-[2px] bg-life-h2" />
            <span className="w-3 h-3 rounded-[2px] bg-life-h4" />
            <span>多</span>
          </span>
        </div>

        <div className="bg-canvas border border-line rounded-control p-4 overflow-x-auto">
          <div className="grid grid-flow-col grid-rows-7 gap-[3px] w-fit">
            {heatmapCells.map((cell) => (
              <div
                key={cell.date}
                title={`${cell.date}：完成 ${cell.count} 项习惯`}
                className={`w-[12px] h-[12px] rounded-[2px] ${getHeatClass(cell.intensity)}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Modal: Add / Edit Habit */}
      <ModalDialog
        open={modalOpen}
        title={editingHabit ? '编辑习惯' : '新增日常习惯'}
        onClose={() => setModalOpen(false)}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
            习惯名称
            <input
              type="text"
              required
              autoFocus
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="例如：每日英语听力 20 分钟"
              className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
            />
          </label>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="h-9 px-4 rounded-control border border-line text-[13px] text-muted hover:text-ink hover:bg-subtle"
            >
              取消
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-control bg-brand text-white text-[13px] font-medium hover:opacity-95"
            >
              {editingHabit ? '保存修改' : '创建习惯'}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
};
