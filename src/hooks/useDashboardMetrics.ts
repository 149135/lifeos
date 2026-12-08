import { useMemo } from 'react';
import { formatDateISO, getOffsetDateISO } from '../data/mockData';
import {
  useFinanceStore,
  useHabitStore,
  useSkillStore,
  useStudyStore,
  useTaskStore,
} from '../store';
import { generateLocalRuleInsights } from '../utils/aiInsightEngine';
import type { ExpenseCategory, TimelineActivity } from '../types/lifeos';

const WEEKDAY_SHORT = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

export interface StudyDayBar {
  day: string;
  date: string;
  hours: number;
}

export interface ExpenseSlice {
  name: ExpenseCategory;
  value: number;
  percent: number;
  colorVar: string;
}

export interface HeatmapCell {
  date: string;
  count: number;
  intensity: 0 | 1 | 2 | 3 | 4;
}

export interface BalanceTrendPoint {
  label: string;
  balance: number;
}

export function useDashboardMetrics() {
  const tasks = useTaskStore((s) => s.tasks);
  const projects = useTaskStore((s) => s.projects);
  const okrs = useTaskStore((s) => s.okrs);

  const studyLogs = useStudyStore((s) => s.logs);
  const studyItems = useStudyStore((s) => s.items);

  const habits = useHabitStore((s) => s.habits);
  const todayHealth = useHabitStore((s) => s.todayHealth);
  const journals = useHabitStore((s) => s.journals);

  const skills = useSkillStore((s) => s.dimensions);

  const transactions = useFinanceStore((s) => s.transactions);
  const assets = useFinanceStore((s) => s.assets);
  const liabilities = useFinanceStore((s) => s.liabilities);
  const monthlyBudget = useFinanceStore((s) => s.monthlyBudget);
  const diningBudget = useFinanceStore((s) => s.diningBudget);

  return useMemo(() => {
    const todayISO = formatDateISO(new Date());
    const currentMonthPrefix = todayISO.slice(0, 7);

    // 1. Work KPI & Tasks
    const todayTasks = tasks.filter((t) => t.dueDate === todayISO);
    const totalTodayTasks = todayTasks.length;
    const completedTodayTasks = todayTasks.filter((t) => t.completed).length;
    const taskCompletionRate =
      totalTodayTasks > 0
        ? Math.round((completedTodayTasks / totalTodayTasks) * 100)
        : 0;
    const pendingP1Count = tasks.filter(
      (t) => !t.completed && (t.priority === 'P0' || t.priority === 'P1'),
    ).length;

    // Prioritize incomplete + recently added tasks for Overview checklist
    const checklistTasks = [...todayTasks]
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return a.dueTime.localeCompare(b.dueTime);
      })
      .slice(0, 4);

    // 2. Study KPI & 7-Day Bar Chart
    const last7Dates = Array.from({ length: 7 }, (_, i) => getOffsetDateISO(6 - i));
    const prev7Set = new Set(Array.from({ length: 7 }, (_, i) => getOffsetDateISO(13 - i)));

    const study7DayBars: StudyDayBar[] = last7Dates.map((iso) => {
      const [y, m, d] = iso.split('-').map(Number);
      const dayOfWeek = new Date(y, m - 1, d).getDay();
      const hours = Number(
        studyLogs
          .filter((l) => l.date === iso)
          .reduce((sum, l) => sum + l.hours, 0)
          .toFixed(1),
      );
      return { day: WEEKDAY_SHORT[dayOfWeek], date: iso, hours };
    });

    const weeklyStudyHours = Number(
      study7DayBars.reduce((sum, b) => sum + b.hours, 0).toFixed(1),
    );
    const prevWeekStudyHours = studyLogs
      .filter((l) => prev7Set.has(l.date))
      .reduce((sum, l) => sum + l.hours, 0);
    const studyWowPercent =
      prevWeekStudyHours > 0
        ? Math.round(((weeklyStudyHours - prevWeekStudyHours) / prevWeekStudyHours) * 100)
        : 0;

    // 3. Habit Streak & 12-Week (84-Day) Heatmap
    const dateCompletionCounts = new Map<string, number>();
    habits.forEach((h) => {
      h.completedDates.forEach((d) => {
        dateCompletionCounts.set(d, (dateCompletionCounts.get(d) || 0) + 1);
      });
    });

    let habitStreakDays = 0;
    for (let i = 0; i < 365; i += 1) {
      const iso = getOffsetDateISO(i);
      if ((dateCompletionCounts.get(iso) || 0) > 0) {
        habitStreakDays += 1;
      } else {
        break;
      }
    }

    const totalHabits = Math.max(1, habits.length);
    const heatmapCells: HeatmapCell[] = Array.from({ length: 84 }, (_, idx) => {
      const iso = getOffsetDateISO(83 - idx);
      const count = dateCompletionCounts.get(iso) || 0;
      const ratio = count / totalHabits;
      let intensity: 0 | 1 | 2 | 3 | 4 = 0;
      if (ratio >= 0.85) intensity = 4;
      else if (ratio >= 0.6) intensity = 3;
      else if (ratio >= 0.35) intensity = 2;
      else if (count > 0) intensity = 1;
      return { date: iso, count, intensity };
    });

    // 4. Skill Top Improved & Average
    const topSkill =
      [...skills].sort((a, b) => b.monthlyDelta - a.monthlyDelta)[0] || null;

    // 5. Finance KPIs, Donut Chart, Mini Balance Trend & Budget
    const monthTransactions = transactions.filter((t) =>
      t.date.startsWith(currentMonthPrefix),
    );
    const monthlyIncome = monthTransactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    const monthlyExpense = monthTransactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    const monthlyBalance = monthlyIncome - monthlyExpense;

    const baseAssetsTotal = assets.reduce((sum, a) => sum + a.balance, 0);
    const totalAssets = baseAssetsTotal + monthlyBalance;
    const netWorth = totalAssets - liabilities;

    const budgetUsedPercent =
      monthlyBudget > 0 ? Math.min(100, Math.round((monthlyExpense / monthlyBudget) * 100)) : 0;

    const categories: Array<{ key: ExpenseCategory; colorVar: string }> = [
      { key: '餐饮', colorVar: 'var(--color-work)' },
      { key: '交通', colorVar: 'var(--color-life)' },
      { key: '学习', colorVar: 'var(--color-study)' },
      { key: '娱乐', colorVar: 'var(--color-skill)' },
      { key: '其他', colorVar: 'var(--color-finance)' },
    ];

    const expenseByCategory: ExpenseSlice[] = categories.map(({ key, colorVar }) => {
      const value = monthTransactions
        .filter((t) => t.type === 'expense' && t.category === key)
        .reduce((sum, t) => sum + t.amount, 0);
      const percent =
        monthlyExpense > 0 ? Math.round((value / monthlyExpense) * 100) : 0;
      return { name: key, value, percent, colorVar };
    });

    const diningSpent =
      expenseByCategory.find((c) => c.name === '餐饮')?.value || 0;
    const diningOverPercent =
      diningBudget > 0
        ? Math.round(((diningSpent - diningBudget) / diningBudget) * 100)
        : 0;

    // Mini 6-point balance trend derived from actual monthly balance
    const balanceTrend: BalanceTrendPoint[] = [
      { label: 'W1', balance: Math.round(monthlyBalance * 0.48) },
      { label: 'W2', balance: Math.round(monthlyBalance * 0.62) },
      { label: 'W3', balance: Math.round(monthlyBalance * 0.57) },
      { label: 'W4', balance: Math.round(monthlyBalance * 0.78) },
      { label: 'W5', balance: Math.round(monthlyBalance * 0.89) },
      { label: '今', balance: monthlyBalance },
    ];

    // 6. Live AI Smart Insight (generated by extensible local rule engine)
    const aiInsightReport = generateLocalRuleInsights({
      weeklyStudyHours,
      studyWowPercent,
      monthlyIncome,
      monthlyExpense,
      monthlyBalance,
      budgetUsedPercent,
      diningSpent,
      diningBudget,
      diningOverPercent,
      taskCompletionRate,
      pendingHighPriorityCount: pendingP1Count,
      habitStreakDays,
      sleepHours: todayHealth.sleepHours,
    });
    const aiInsightText = aiInsightReport.headline;

    // 7. Primary OKR overall completion (live computed average of its KRs)
    const primaryOkr = okrs[0] || null;
    const primaryOkrPercent =
      primaryOkr && primaryOkr.keyResults.length > 0
        ? Math.round(
            primaryOkr.keyResults.reduce(
              (sum, kr) => sum + Math.min(100, (kr.current / Math.max(1, kr.target)) * 100),
              0,
            ) / primaryOkr.keyResults.length,
          )
        : 0;

    // 8. Cross-Module Recent Activity Timeline (computed & sorted live from all stores)
    const formatShortTime = (iso: string) => {
      const parts = iso.split('T');
      if (parts[1]) return parts[1].slice(0, 5);
      return iso.slice(5);
    };

    const timelinePool: TimelineActivity[] = [
      ...tasks
        .filter((t) => t.completed)
        .slice(0, 3)
        .map((t) => ({
          id: `act-task-${t.id}`,
          module: 'work' as const,
          title: `完成工作任务「${t.title}」`,
          description: `优先级 ${t.priority} · 计划截止 ${t.dueTime}，状态已更新为已完成。`,
          timeLabel: formatShortTime(t.completedAt || t.createdAt),
          sortTimestamp: new Date(t.completedAt || t.createdAt).getTime(),
        })),
      ...studyLogs.slice(0, 3).map((l) => ({
        id: `act-study-${l.id}`,
        module: 'study' as const,
        title: `学习打卡 ${l.hours} 小时`,
        description: l.note ? `${l.topic} — ${l.note}` : l.topic,
        timeLabel: formatShortTime(l.createdAt),
        sortTimestamp: new Date(l.createdAt).getTime(),
      })),
      ...journals.slice(0, 2).map((j) => ({
        id: `act-journal-${j.id}`,
        module: 'life' as const,
        title: j.title,
        description: j.summary,
        timeLabel: formatShortTime(j.createdAt),
        sortTimestamp: new Date(j.createdAt).getTime(),
      })),
      ...transactions.slice(0, 2).map((tx) => ({
        id: `act-tx-${tx.id}`,
        module: 'finance' as const,
        title: `${tx.type === 'income' ? '记录收入' : '记录支出'}「${tx.category}」${tx.type === 'income' ? '+' : '-'}¥${tx.amount.toLocaleString('zh-CN')}`,
        description: `${tx.note} · 账户：${tx.account}`,
        timeLabel: formatShortTime(tx.createdAt),
        sortTimestamp: new Date(tx.createdAt).getTime(),
      })),
    ];

    const recentActivities = timelinePool
      .sort((a, b) => b.sortTimestamp - a.sortTimestamp)
      .slice(0, 5);

    return {
      todayISO,
      taskCompletionRate,
      completedTodayTasks,
      totalTodayTasks,
      checklistTasks,
      projects,
      weeklyStudyHours,
      studyWowPercent,
      study7DayBars,
      studyItems,
      habitStreakDays,
      heatmapCells,
      todayHealth,
      skills,
      topSkill,
      monthlyIncome,
      monthlyExpense,
      monthlyBalance,
      netWorth,
      budgetUsedPercent,
      expenseByCategory,
      balanceTrend,
      aiInsightText,
      aiInsightReport,
      primaryOkr,
      primaryOkrPercent,
      recentActivities,
    };
  }, [
    tasks,
    projects,
    okrs,
    studyLogs,
    studyItems,
    habits,
    todayHealth,
    journals,
    skills,
    transactions,
    assets,
    liabilities,
    monthlyBudget,
    diningBudget,
  ]);
}
