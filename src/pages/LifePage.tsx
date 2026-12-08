import React, { useMemo, useState } from 'react';
import {
  Bed,
  Check,
  Droplets,
  Edit3,
  Footprints,
  Image as ImageIcon,
  Plus,
  Search,
  Smile,
  Trash2,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ModalDialog } from '../components/common/ModalDialog';
import { formatDateISO, getOffsetDateISO } from '../data/mockData';
import { useHabitStore, useUIStore } from '../store';
import { MOOD_EMOJI_MAP } from '../store/useHabitStore';
import type { DailyHealthRecord, HabitItem, JournalEntry } from '../types/lifeos';

const MOOD_OPTIONS: Array<{ value: DailyHealthRecord['mood']; emoji: string }> = [
  { value: '开心', emoji: '😄' },
  { value: '良好', emoji: '😊' },
  { value: '平静', emoji: '🙂' },
  { value: '一般', emoji: '😐' },
  { value: '疲惫', emoji: '😴' },
];

const WEEKDAY_LABELS = ['一', '二', '三', '四', '五', '六', '日'];
const WEEKDAY_FULL = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

function getCurrentWeekDates(): Array<{ label: string; iso: string }> {
  const now = new Date();
  const jsDay = now.getDay(); // 0 Sun .. 6 Sat
  const diffToMonday = jsDay === 0 ? -6 : 1 - jsDay;
  const monday = new Date(now);
  monday.setDate(now.getDate() + diffToMonday);
  return WEEKDAY_LABELS.map((label, idx) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + idx);
    return { label, iso: formatDateISO(d) };
  });
}

function calcHabitStreak(completedDates: string[]): number {
  const set = new Set(completedDates);
  let streak = 0;
  for (let i = 0; i < 365; i += 1) {
    const iso = getOffsetDateISO(i);
    if (set.has(iso)) {
      streak += 1;
    } else if (i === 0) {
      // Allow yesterday's ongoing streak if today isn't checked yet
      continue;
    } else {
      break;
    }
  }
  return streak;
}

function formatChineseDateWithWeekday(iso: string): string {
  const parts = iso.split('-').map(Number);
  if (parts.length !== 3) return iso;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return `${parts[0]}年${parts[1]}月${parts[2]}日 ${WEEKDAY_FULL[d.getDay()]}`;
}

export const LifePage: React.FC = () => {
  const habits = useHabitStore((s) => s.habits);
  const todayHealth = useHabitStore((s) => s.todayHealth);
  const healthTrends = useHabitStore((s) => s.healthTrends);
  const journals = useHabitStore((s) => s.journals);

  const toggleHabitDate = useHabitStore((s) => s.toggleHabitDate);
  const addHabit = useHabitStore((s) => s.addHabit);
  const updateHabit = useHabitStore((s) => s.updateHabit);
  const deleteHabit = useHabitStore((s) => s.deleteHabit);
  const updateHealth = useHabitStore((s) => s.updateHealth);
  const addWater = useHabitStore((s) => s.addWater);
  const addJournal = useHabitStore((s) => s.addJournal);
  const updateJournal = useHabitStore((s) => s.updateJournal);
  const deleteJournal = useHabitStore((s) => s.deleteJournal);
  const touchSyncedAt = useUIStore((s) => s.touchSyncedAt);

  const todayISO = useMemo(() => formatDateISO(new Date()), []);
  const currentMonthPrefix = todayISO.slice(0, 7);
  const weekDays = useMemo(() => getCurrentWeekDates(), []);

  // Filters
  const [habitFilter, setHabitFilter] = useState<'all' | 'pending' | 'done'>('all');
  const [journalTab, setJournalTab] = useState<'all' | 'withImage' | 'thisMonth'>('all');
  const [journalQuery, setJournalQuery] = useState('');

  // Modals
  const [healthModalOpen, setHealthModalOpen] = useState(false);
  const [sleepForm, setSleepForm] = useState(String(todayHealth.sleepHours));
  const [bedTimeForm, setBedTimeForm] = useState(todayHealth.bedTime || '23:15');
  const [wakeTimeForm, setWakeTimeForm] = useState(todayHealth.wakeTime || '06:45');
  const [deepSleepForm, setDeepSleepForm] = useState(String(todayHealth.deepSleepHours ?? 2.2));
  const [stepsForm, setStepsForm] = useState(String(todayHealth.steps));
  const [stepGoalForm, setStepGoalForm] = useState(String(todayHealth.stepGoal ?? 10000));
  const [waterGoalForm, setWaterGoalForm] = useState(String(todayHealth.waterGoalMl ?? 2000));

  const [habitModalOpen, setHabitModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<HabitItem | null>(null);
  const [habitNameInput, setHabitNameInput] = useState('');

  const [journalModalOpen, setJournalModalOpen] = useState(false);
  const [editingJournal, setEditingJournal] = useState<JournalEntry | null>(null);
  const [jTitle, setJTitle] = useState('');
  const [jDate, setJDate] = useState(todayISO);
  const [jMood, setJMood] = useState<DailyHealthRecord['mood']>('平静');
  const [jWeather, setJWeather] = useState('晴 14°C');
  const [jImageLabel, setJImageLabel] = useState('');
  const [jSummary, setJSummary] = useState('');

  // Live metrics
  const { weeklyCompletionRate, overallStreak, avgSleep, avgExercise } = useMemo(() => {
    const totalSlots = habits.length * weekDays.length;
    let checkedSlots = 0;
    const dateCounts = new Map<string, number>();

    habits.forEach((h) => {
      const set = new Set(h.completedDates);
      weekDays.forEach((wd) => {
        if (set.has(wd.iso)) checkedSlots += 1;
      });
      h.completedDates.forEach((d) => {
        dateCounts.set(d, (dateCounts.get(d) || 0) + 1);
      });
    });

    let streak = 0;
    for (let i = 0; i < 365; i += 1) {
      if ((dateCounts.get(getOffsetDateISO(i)) || 0) > 0) {
        streak += 1;
      } else {
        break;
      }
    }

    const sleepAvg =
      healthTrends.length > 0
        ? (
            healthTrends.reduce((sum, p) => sum + p.sleepHours, 0) / healthTrends.length
          ).toFixed(1)
        : String(todayHealth.sleepHours);
    const exerciseAvg =
      healthTrends.length > 0
        ? Math.round(
            healthTrends.reduce((sum, p) => sum + p.exerciseMin, 0) / healthTrends.length,
          )
        : 35;

    return {
      weeklyCompletionRate: totalSlots > 0 ? Math.round((checkedSlots / totalSlots) * 100) : 0,
      overallStreak: streak,
      avgSleep: sleepAvg,
      avgExercise: exerciseAvg,
    };
  }, [habits, weekDays, healthTrends, todayHealth.sleepHours]);

  const filteredHabits = useMemo(() => {
    return habits.filter((h) => {
      const doneToday = h.completedDates.includes(todayISO);
      if (habitFilter === 'pending') return !doneToday;
      if (habitFilter === 'done') return doneToday;
      return true;
    });
  }, [habits, habitFilter, todayISO]);

  const filteredJournals = useMemo(() => {
    const q = journalQuery.trim().toLowerCase();
    return journals.filter((j) => {
      if (journalTab === 'withImage' && !j.imageLabel) return false;
      if (journalTab === 'thisMonth' && !j.date.startsWith(currentMonthPrefix)) return false;
      if (q) {
        return (
          j.title.toLowerCase().includes(q) ||
          j.summary.toLowerCase().includes(q) ||
          j.mood.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [journals, journalTab, journalQuery, currentMonthPrefix]);

  const stepGoal = todayHealth.stepGoal || 10000;
  const stepPercent = Math.min(100, Math.round((todayHealth.steps / Math.max(1, stepGoal)) * 100));
  const waterGoal = todayHealth.waterGoalMl || 2000;
  const waterCups = Math.round(todayHealth.waterMl / 250);
  const waterTargetCups = Math.max(1, Math.round(waterGoal / 250));

  const openHealthModal = () => {
    setSleepForm(String(todayHealth.sleepHours));
    setBedTimeForm(todayHealth.bedTime || '23:15');
    setWakeTimeForm(todayHealth.wakeTime || '06:45');
    setDeepSleepForm(String(todayHealth.deepSleepHours ?? 2.2));
    setStepsForm(String(todayHealth.steps));
    setStepGoalForm(String(todayHealth.stepGoal ?? 10000));
    setWaterGoalForm(String(todayHealth.waterGoalMl ?? 2000));
    setHealthModalOpen(true);
  };

  const handleSaveHealth = (e: React.FormEvent) => {
    e.preventDefault();
    updateHealth({
      sleepHours: Math.max(0, Math.min(24, Number(sleepForm) || 7.5)),
      bedTime: bedTimeForm.trim() || '23:15',
      wakeTime: wakeTimeForm.trim() || '06:45',
      deepSleepHours: Math.max(0, Math.min(12, Number(deepSleepForm) || 2.0)),
      steps: Math.max(0, Number(stepsForm) || 0),
      stepGoal: Math.max(1000, Number(stepGoalForm) || 10000),
      waterGoalMl: Math.max(500, Number(waterGoalForm) || 2000),
    });
    touchSyncedAt();
    setHealthModalOpen(false);
  };

  const openNewHabitModal = () => {
    setEditingHabit(null);
    setHabitNameInput('');
    setHabitModalOpen(true);
  };

  const openEditHabitModal = (habit: HabitItem) => {
    setEditingHabit(habit);
    setHabitNameInput(habit.name);
    setHabitModalOpen(true);
  };

  const handleSaveHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!habitNameInput.trim()) return;
    if (editingHabit) {
      updateHabit(editingHabit.id, habitNameInput);
    } else {
      addHabit(habitNameInput);
    }
    touchSyncedAt();
    setHabitModalOpen(false);
  };

  const openNewJournalModal = () => {
    setEditingJournal(null);
    setJTitle('');
    setJDate(todayISO);
    setJMood(todayHealth.mood);
    setJWeather('晴 14°C');
    setJImageLabel('');
    setJSummary('');
    setJournalModalOpen(true);
  };

  const openEditJournalModal = (entry: JournalEntry) => {
    setEditingJournal(entry);
    setJTitle(entry.title);
    setJDate(entry.date);
    setJMood(
      (MOOD_OPTIONS.find((m) => m.value === entry.mood)?.value || '平静') as DailyHealthRecord['mood'],
    );
    setJWeather(entry.weather);
    setJImageLabel(entry.imageLabel || '');
    setJSummary(entry.summary);
    setJournalModalOpen(true);
  };

  const handleSaveJournal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jTitle.trim() || !jSummary.trim()) return;
    if (editingJournal) {
      updateJournal(editingJournal.id, {
        title: jTitle.trim(),
        date: jDate,
        mood: jMood,
        weather: jWeather.trim() || '晴 14°C',
        imageLabel: jImageLabel.trim() || undefined,
        summary: jSummary.trim(),
      });
    } else {
      addJournal({
        title: jTitle,
        summary: jSummary,
        mood: jMood,
        weather: jWeather,
        date: jDate,
        imageLabel: jImageLabel,
      });
    }
    touchSyncedAt();
    setJournalModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-module-life shrink-0" />
            <h1 className="text-[22px] leading-7 font-bold text-ink">生活详情</h1>
          </div>
          <p className="text-[13px] text-muted mt-1">
            今日体征概览、每周习惯打卡、睡眠运动趋势与随笔记录
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={openHealthModal}
            className="h-9 px-3.5 rounded-control bg-surface border border-line text-[13px] font-medium text-ink hover:bg-subtle inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Edit3 className="w-3.5 h-3.5 stroke-[1.75]" />
            <span>编辑体征</span>
          </button>
          <button
            type="button"
            onClick={openNewJournalModal}
            className="h-9 px-4 rounded-control bg-brand hover:opacity-95 text-white text-[13px] font-medium inline-flex items-center gap-1.5 transition-opacity whitespace-nowrap"
          >
            <Plus className="w-4 h-4 stroke-[2]" />
            <span>写日记</span>
          </button>
        </div>
      </div>

      {/* Top 4 Vital KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: 睡眠时长 */}
        <div
          onClick={openHealthModal}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && openHealthModal()}
          className="bg-surface border border-line rounded-card p-5 shadow-card hover:border-module-life/50 transition-colors cursor-pointer flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-muted">睡眠时长</span>
            <Bed className="w-5 h-5 text-module-life stroke-[1.75]" />
          </div>
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-[30px] leading-9 font-bold text-ink tabular-num">
                {todayHealth.sleepHours}
              </span>
              <span className="text-[13px] text-muted">小时</span>
            </div>
            <p className="text-[12px] text-muted mt-1.5 tabular-num">
              {todayHealth.bedTime || '23:15'} 入睡 · {todayHealth.wakeTime || '06:45'} 起床 · 深睡{' '}
              {todayHealth.deepSleepHours ?? 2.2}h
            </p>
          </div>
        </div>

        {/* KPI 2: 今日步数 */}
        <div className="bg-surface border border-line rounded-card p-5 shadow-card flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-muted">今日步数</span>
            <Footprints className="w-5 h-5 text-module-life stroke-[1.75]" />
          </div>
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-1.5">
                <span className="text-[30px] leading-9 font-bold text-ink tabular-num">
                  {todayHealth.steps.toLocaleString('zh-CN')}
                </span>
                <span className="text-[13px] text-muted">步</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  updateHealth({ steps: todayHealth.steps + 500 });
                  touchSyncedAt();
                }}
                className="px-2 py-0.5 rounded-md bg-subtle hover:bg-brand-soft text-[11px] font-medium text-module-life transition-colors tabular-num"
              >
                +500
              </button>
            </div>
            <p className="text-[12px] text-muted mt-1 tabular-num">
              目标 {stepGoal.toLocaleString('zh-CN')} 步 · 已完成 {stepPercent}%
            </p>
            <div className="w-full h-1.5 bg-track rounded-full overflow-hidden mt-2">
              <div
                className="h-full bg-module-life rounded-full transition-all"
                style={{ width: `${stepPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* KPI 3: 今日饮水 */}
        <div className="bg-surface border border-line rounded-card p-5 shadow-card flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-muted">今日饮水</span>
            <Droplets className="w-5 h-5 text-module-life stroke-[1.75]" />
          </div>
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-[30px] leading-9 font-bold text-ink tabular-num">
                {todayHealth.waterMl.toLocaleString('zh-CN')}
              </span>
              <span className="text-[13px] text-muted">ml</span>
            </div>
            <div className="flex items-center justify-between gap-2 mt-1.5">
              <span className="text-[12px] text-muted tabular-num">
                目标 {waterGoal.toLocaleString('zh-CN')} ml · {waterCups}/{waterTargetCups} 杯
              </span>
              <button
                type="button"
                onClick={() => {
                  addWater(250);
                  touchSyncedAt();
                }}
                className="px-2.5 py-1 rounded-md bg-module-life/15 hover:bg-module-life/25 text-module-life text-[12px] font-semibold transition-colors tabular-num shrink-0"
              >
                +250ml
              </button>
            </div>
          </div>
        </div>

        {/* KPI 4: 今日心情 */}
        <div className="bg-surface border border-line rounded-card p-5 shadow-card flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-muted">今日心情</span>
            <Smile className="w-5 h-5 text-module-life stroke-[1.75]" />
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="flex items-center justify-between w-full gap-1">
              {MOOD_OPTIONS.map((m) => {
                const active = todayHealth.mood === m.value;
                return (
                  <button
                    key={m.value}
                    type="button"
                    title={m.value}
                    onClick={() => {
                      updateHealth({ mood: m.value });
                      touchSyncedAt();
                    }}
                    className={`w-9 h-9 rounded-control flex items-center justify-center text-[18px] transition-all ${
                      active
                        ? 'bg-module-life/15 ring-2 ring-module-life scale-105'
                        : 'hover:bg-subtle opacity-75 hover:opacity-100'
                    }`}
                  >
                    {m.emoji}
                  </button>
                );
              })}
            </div>
            <span className="text-[12px] text-muted">
              当前状态：<span className="font-medium text-ink">{todayHealth.mood}</span>
            </span>
          </div>
        </div>
      </section>

      {/* Middle 2-Column Section: Weekly Habit Matrix + 30-Day Trend Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Weekly Habit Check-In Matrix */}
        <section className="lg:col-span-7 bg-surface border border-line rounded-card p-5 shadow-card flex flex-col gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-semibold text-ink">本周习惯打卡</h2>
              <p className="text-[12px] text-muted mt-0.5 tabular-num">
                本周达成率 {weeklyCompletionRate}% · 当前连续 {overallStreak} 天（点击圆点即可直接打卡）
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-control bg-subtle p-0.5 text-[12px]">
                {(
                  [
                    { key: 'all', label: '全部' },
                    { key: 'pending', label: '今日待打' },
                    { key: 'done', label: '已打卡' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setHabitFilter(tab.key)}
                    className={`px-2.5 py-1 rounded-[6px] transition-colors ${
                      habitFilter === tab.key
                        ? 'bg-surface text-ink font-medium shadow-sm'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={openNewHabitModal}
                className="h-8 px-3 rounded-control bg-brand-soft text-brand-deep hover:opacity-90 text-[12px] font-medium inline-flex items-center gap-1 transition-opacity whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2]" />
                <span>新增习惯</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] border-collapse">
              <thead>
                <tr className="border-b border-line text-[12px] text-muted">
                  <th className="text-left font-medium py-2.5 pr-3">习惯名称</th>
                  {weekDays.map((wd) => {
                    const isToday = wd.iso === todayISO;
                    return (
                      <th
                        key={wd.iso}
                        className={`text-center font-medium py-2.5 w-10 ${
                          isToday ? 'text-brand-deep font-semibold' : ''
                        }`}
                      >
                        {wd.label}
                      </th>
                    );
                  })}
                  <th className="text-right font-medium py-2.5 pl-2 w-14">连胜</th>
                  <th className="text-right font-medium py-2.5 pl-2 w-16">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredHabits.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-8 text-center text-[13px] text-muted">
                      当前筛选下暂无习惯，点击右上角「+ 新增习惯」开始养成节奏。
                    </td>
                  </tr>
                ) : (
                  filteredHabits.map((habit) => {
                    const streak = calcHabitStreak(habit.completedDates);
                    const dateSet = new Set(habit.completedDates);
                    return (
                      <tr key={habit.id} className="group hover:bg-canvas/60 transition-colors">
                        <td className="py-3 pr-3 text-[13px] font-medium text-ink">
                          {habit.name}
                        </td>
                        {weekDays.map((wd) => {
                          const checked = dateSet.has(wd.iso);
                          return (
                            <td key={wd.iso} className="py-3 text-center">
                              <button
                                type="button"
                                aria-label={`${habit.name} ${wd.iso} ${checked ? '取消打卡' : '打卡'}`}
                                onClick={() => {
                                  toggleHabitDate(habit.id, wd.iso);
                                  touchSyncedAt();
                                }}
                                className={`w-7 h-7 rounded-full inline-flex items-center justify-center transition-all ${
                                  checked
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
                              onClick={() => openEditHabitModal(habit)}
                              aria-label={`编辑习惯 ${habit.name}`}
                              className="p-1.5 rounded-md text-muted hover:text-ink hover:bg-subtle transition-colors"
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
                              className="p-1.5 rounded-md text-muted hover:text-status-danger hover:bg-subtle transition-colors"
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

        {/* Right: 30-Day Sleep & Exercise Trend */}
        <section className="lg:col-span-5 bg-surface border border-line rounded-card p-5 shadow-card flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-[16px] font-semibold text-ink">近 30 天睡眠与运动趋势</h2>
              <p className="text-[12px] text-muted mt-0.5 tabular-num">
                日均睡眠 {avgSleep}h · 日均运动 {avgExercise} 分钟
              </p>
            </div>
            <div className="flex items-center gap-3 text-[12px] text-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-module-life" />
                睡眠时长 h
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-brand" />
                运动时长 min
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={[...healthTrends]} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'var(--color-text-secondary)', fontSize: 11 }}
                />
                <YAxis
                  yAxisId="sleep"
                  domain={[5, 9.5]}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${v}h`}
                  tick={{ fill: 'var(--color-text-secondary)', fontSize: 11 }}
                />
                <YAxis yAxisId="exercise" orientation="right" domain={[0, 70]} hide />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: 'var(--color-text-primary)',
                  }}
                />
                <Line
                  yAxisId="sleep"
                  type="monotone"
                  dataKey="sleepHours"
                  name="睡眠时长 (h)"
                  stroke="var(--color-life)"
                  strokeWidth={2.2}
                  dot={{ r: 3.5, fill: 'var(--color-life)' }}
                  isAnimationActive={false}
                />
                <Line
                  yAxisId="exercise"
                  type="monotone"
                  dataKey="exerciseMin"
                  name="运动时长 (min)"
                  stroke="var(--color-primary)"
                  strokeWidth={2.2}
                  dot={{ r: 3.5, fill: 'var(--color-primary)' }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Bottom Section: Journal Entries */}
      <section className="bg-surface border border-line rounded-card p-5 shadow-card flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-[16px] font-semibold text-ink">日记随笔</h2>
            <div className="inline-flex rounded-control bg-subtle p-0.5 text-[12px]">
              {(
                [
                  { key: 'all', label: '全部' },
                  { key: 'withImage', label: '带图' },
                  { key: 'thisMonth', label: '本月' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setJournalTab(tab.key)}
                  className={`px-3 py-1 rounded-[6px] transition-colors ${
                    journalTab === tab.key
                      ? 'bg-surface text-ink font-medium shadow-sm'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={journalQuery}
                onChange={(e) => setJournalQuery(e.target.value)}
                placeholder="筛选标题、心情或正文..."
                className="h-8 pl-8 pr-3 w-52 rounded-control bg-canvas border border-line text-[12px] text-ink placeholder:text-muted focus:outline-none focus:border-brand"
              />
            </div>
            <button
              type="button"
              onClick={openNewJournalModal}
              className="h-8 px-3 rounded-control bg-brand text-white text-[12px] font-medium inline-flex items-center gap-1 hover:opacity-95 transition-opacity whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2]" />
              <span>新增随笔</span>
            </button>
          </div>
        </div>

        {filteredJournals.length === 0 ? (
          <div className="py-10 text-center text-[13px] text-muted bg-canvas border border-line rounded-control">
            暂无符合条件的日记随笔，点击「新增随笔」记录今日生活片段。
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {filteredJournals.map((entry) => {
              const moodEmoji =
                MOOD_EMOJI_MAP[entry.mood as DailyHealthRecord['mood']] || '🙂';
              return (
                <article
                  key={entry.id}
                  className="bg-canvas border border-line rounded-card p-4 flex flex-col justify-between gap-3 hover:border-module-life/50 transition-colors"
                >
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="text-muted tabular-num">
                        {formatChineseDateWithWeekday(entry.date)}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="px-2 py-0.5 rounded-full bg-module-life/12 text-module-life font-medium">
                          {moodEmoji} {entry.mood}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-subtle text-muted">
                          {entry.weather}
                        </span>
                      </div>
                    </div>

                    <h3 className="text-[15px] font-semibold text-ink leading-snug">
                      {entry.title}
                    </h3>
                    <p className="text-[13px] text-muted leading-relaxed line-clamp-3">
                      {entry.summary}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-line">
                    {entry.imageLabel ? (
                      <span className="inline-flex items-center gap-1.5 text-[11px] text-muted bg-surface border border-line px-2.5 py-1 rounded-md">
                        <ImageIcon className="w-3.5 h-3.5 text-brand" />
                        {entry.imageLabel}
                      </span>
                    ) : (
                      <span className="text-[11px] text-muted">文字随笔</span>
                    )}

                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditJournalModal(entry)}
                        aria-label={`编辑日记 ${entry.title}`}
                        className="p-1.5 rounded-md text-muted hover:text-ink hover:bg-surface transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          deleteJournal(entry.id);
                          touchSyncedAt();
                        }}
                        aria-label={`删除日记 ${entry.title}`}
                        className="p-1.5 rounded-md text-muted hover:text-status-danger hover:bg-surface transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Modal: Edit Today Health Vitals */}
      <ModalDialog
        open={healthModalOpen}
        title="编辑今日体征数据"
        subtitle="保存后实时同步至总览控制台生活模块与近 30 天趋势曲线"
        onClose={() => setHealthModalOpen(false)}
      >
        <form onSubmit={handleSaveHealth} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              睡眠时长（小时）
              <input
                type="number"
                step="0.1"
                min="0"
                max="24"
                value={sleepForm}
                onChange={(e) => setSleepForm(e.target.value)}
                className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink tabular-num focus:outline-none focus:border-brand"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              深睡时长（小时）
              <input
                type="number"
                step="0.1"
                min="0"
                max="12"
                value={deepSleepForm}
                onChange={(e) => setDeepSleepForm(e.target.value)}
                className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink tabular-num focus:outline-none focus:border-brand"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              入睡时间
              <input
                type="time"
                value={bedTimeForm}
                onChange={(e) => setBedTimeForm(e.target.value)}
                className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink tabular-num focus:outline-none focus:border-brand"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              起床时间
              <input
                type="time"
                value={wakeTimeForm}
                onChange={(e) => setWakeTimeForm(e.target.value)}
                className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink tabular-num focus:outline-none focus:border-brand"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              今日步数
              <input
                type="number"
                min="0"
                value={stepsForm}
                onChange={(e) => setStepsForm(e.target.value)}
                className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink tabular-num focus:outline-none focus:border-brand"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              每日步数目标
              <input
                type="number"
                min="1000"
                step="500"
                value={stepGoalForm}
                onChange={(e) => setStepGoalForm(e.target.value)}
                className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink tabular-num focus:outline-none focus:border-brand"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
            每日饮水目标（ml）
            <input
              type="number"
              min="500"
              step="250"
              value={waterGoalForm}
              onChange={(e) => setWaterGoalForm(e.target.value)}
              className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink tabular-num focus:outline-none focus:border-brand"
            />
          </label>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setHealthModalOpen(false)}
              className="h-9 px-4 rounded-control border border-line text-[13px] text-muted hover:text-ink hover:bg-subtle"
            >
              取消
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-control bg-brand text-white text-[13px] font-medium hover:opacity-95"
            >
              保存体征
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Modal: Add / Edit Habit */}
      <ModalDialog
        open={habitModalOpen}
        title={editingHabit ? '编辑习惯' : '新增日常习惯'}
        subtitle="添加后即可在每周打卡矩阵中直接点击记录"
        onClose={() => setHabitModalOpen(false)}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSaveHabit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
            习惯名称
            <input
              type="text"
              required
              autoFocus
              value={habitNameInput}
              onChange={(e) => setHabitNameInput(e.target.value)}
              placeholder="例如：每日拉伸 15 分钟"
              className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
            />
          </label>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setHabitModalOpen(false)}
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

      {/* Modal: Add / Edit Journal */}
      <ModalDialog
        open={journalModalOpen}
        title={editingJournal ? '编辑日记随笔' : '写一篇日记随笔'}
        subtitle="记录日常生活瞬间与心情变化，实时同步至总览最近动态"
        onClose={() => setJournalModalOpen(false)}
      >
        <form onSubmit={handleSaveJournal} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
            标题
            <input
              type="text"
              required
              value={jTitle}
              onChange={(e) => setJTitle(e.target.value)}
              placeholder="例如：清晨慢跑与周末整理"
              className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
            />
          </label>
          <div className="grid grid-cols-3 gap-3">
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              日期
              <input
                type="date"
                required
                value={jDate}
                onChange={(e) => setJDate(e.target.value)}
                className="h-9 px-2.5 rounded-control bg-canvas border border-line text-[13px] text-ink tabular-num focus:outline-none focus:border-brand"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              心情
              <select
                value={jMood}
                onChange={(e) => setJMood(e.target.value as DailyHealthRecord['mood'])}
                className="h-9 px-2.5 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
              >
                {MOOD_OPTIONS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.emoji} {m.value}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              天气
              <input
                type="text"
                value={jWeather}
                onChange={(e) => setJWeather(e.target.value)}
                placeholder="晴 14°C"
                className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
            图片附件说明（可选，用于「带图」筛选）
            <input
              type="text"
              value={jImageLabel}
              onChange={(e) => setJImageLabel(e.target.value)}
              placeholder="例如：公园晨光 · 2 张图片"
              className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
            正文内容
            <textarea
              rows={4}
              required
              value={jSummary}
              onChange={(e) => setJSummary(e.target.value)}
              placeholder="写下今天的收获、思考或小确幸..."
              className="p-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand resize-none"
            />
          </label>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setJournalModalOpen(false)}
              className="h-9 px-4 rounded-control border border-line text-[13px] text-muted hover:text-ink hover:bg-subtle"
            >
              取消
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-control bg-brand text-white text-[13px] font-medium hover:opacity-95"
            >
              {editingJournal ? '保存修改' : '发布日记'}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
};
