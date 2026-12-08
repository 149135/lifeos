import type { ModuleKey } from '../types/lifeos';

export interface LocalInsightSnapshot {
  readonly weeklyStudyHours: number;
  readonly studyWowPercent: number;
  readonly monthlyIncome: number;
  readonly monthlyExpense: number;
  readonly monthlyBalance: number;
  readonly budgetUsedPercent: number;
  readonly diningSpent: number;
  readonly diningBudget: number;
  readonly diningOverPercent: number;
  readonly taskCompletionRate: number;
  readonly pendingHighPriorityCount: number;
  readonly habitStreakDays: number;
  readonly sleepHours: number;
}

export interface InsightRuleCard {
  readonly id: string;
  readonly module: ModuleKey;
  readonly severity: 'positive' | 'warning' | 'info';
  readonly title: string;
  readonly summary: string;
  readonly actionText: string;
  readonly actionPath: string;
}

export interface LocalInsightReport {
  /** Single-sentence summary displayed in the Overview AI Smart Insight banner */
  readonly headline: string;
  /** Structured per-domain rule outputs displayed on /ai-report */
  readonly rules: ReadonlyArray<InsightRuleCard>;
  /** Engine identifier — ready to be replaced or augmented by an LLM API provider */
  readonly engineLabel: string;
}

/**
 * Rule-based local AI insight generator.
 * Pure deterministic function over live Zustand store metrics.
 * Future V2.x LLM API integration can pass the exact same `LocalInsightSnapshot`
 * as structured context to an external model and fall back here when offline.
 */
export function generateLocalRuleInsights(
  snapshot: LocalInsightSnapshot,
): LocalInsightReport {
  const rules: InsightRuleCard[] = [];

  // Rule 1: Weekly study duration change
  let studyClause: string;
  if (snapshot.studyWowPercent > 0) {
    studyClause = `本周学习时长提升 ${snapshot.studyWowPercent}%（累计 ${snapshot.weeklyStudyHours}h）`;
    rules.push({
      id: 'rule-study-up',
      module: 'study',
      severity: 'positive',
      title: `本周学习时长提升 ${snapshot.studyWowPercent}%`,
      summary: `近 7 天累计学习 ${snapshot.weeklyStudyHours} 小时，较上周保持上升势头。建议趁热打铁完成当前在读书籍的核心章节笔记沉淀。`,
      actionText: '前往学习详情',
      actionPath: '/study',
    });
  } else if (snapshot.studyWowPercent < 0) {
    studyClause = `本周学习时长较上周下降 ${Math.abs(snapshot.studyWowPercent)}%（累计 ${snapshot.weeklyStudyHours}h）`;
    rules.push({
      id: 'rule-study-down',
      module: 'study',
      severity: 'warning',
      title: `本周学习时长回落 ${Math.abs(snapshot.studyWowPercent)}%`,
      summary: `近 7 天累计学习 ${snapshot.weeklyStudyHours} 小时，略低于上周节奏。建议每天预留 45 分钟固定专注时段恢复投入。`,
      actionText: '补充今日学习计划',
      actionPath: '/study',
    });
  } else {
    studyClause = `本周学习节奏平稳（累计 ${snapshot.weeklyStudyHours}h）`;
    rules.push({
      id: 'rule-study-flat',
      module: 'study',
      severity: 'info',
      title: '本周学习时长保持稳定',
      summary: `近 7 天累计学习 ${snapshot.weeklyStudyHours} 小时，与上周基本持平，可适当增加输出型笔记巩固吸收率。`,
      actionText: '查看学习详情',
      actionPath: '/study',
    });
  }

  // Rule 2: Dining & overall monthly budget guard
  let financeClause: string;
  if (snapshot.diningOverPercent > 0) {
    financeClause = `但餐饮支出超出预算 ${snapshot.diningOverPercent}%，建议下周将工作日外食控制在 3 次以内`;
    rules.push({
      id: 'rule-finance-dining',
      module: 'finance',
      severity: 'warning',
      title: `餐饮支出超出月度预算 ${snapshot.diningOverPercent}%`,
      summary: `本月餐饮已花费 ¥${snapshot.diningSpent.toLocaleString('zh-CN')}（预算 ¥${snapshot.diningBudget.toLocaleString('zh-CN')}），建议适当减少高价外食与外卖频次，或调整分类预算配额。`,
      actionText: '检查收支与预算',
      actionPath: '/finance',
    });
  } else if (snapshot.budgetUsedPercent >= 85) {
    financeClause = `且本月总预算已使用 ${snapshot.budgetUsedPercent}%，需注意控制大额非必要消费`;
    rules.push({
      id: 'rule-finance-budget-high',
      module: 'finance',
      severity: 'warning',
      title: `本月总预算使用率已达 ${snapshot.budgetUsedPercent}%`,
      summary: `本月已支出 ¥${snapshot.monthlyExpense.toLocaleString('zh-CN')}，建议暂缓非刚需大额采购以守住月度储蓄目标。`,
      actionText: '查看理财流水',
      actionPath: '/finance',
    });
  } else {
    financeClause = `且本月预算控制健康（已用 ${snapshot.budgetUsedPercent}%）`;
    rules.push({
      id: 'rule-finance-healthy',
      module: 'finance',
      severity: 'positive',
      title: `本月财务结余健康（已用预算 ${snapshot.budgetUsedPercent}%）`,
      summary: `本月结余 ¥${snapshot.monthlyBalance.toLocaleString('zh-CN')}，收支结构稳健，可将部分结余按资产配置比例定投沉淀。`,
      actionText: '查看资产全景',
      actionPath: '/finance',
    });
  }

  // Rule 3: High-priority tasks backlog
  let taskClause: string;
  if (snapshot.pendingHighPriorityCount > 0) {
    taskClause = `，并优先收尾 ${snapshot.pendingHighPriorityCount} 项高优任务。`;
    rules.push({
      id: 'rule-work-p1',
      module: 'work',
      severity: snapshot.pendingHighPriorityCount >= 4 ? 'warning' : 'info',
      title: `待收尾高优任务 ${snapshot.pendingHighPriorityCount} 项`,
      summary: `今日任务完成率 ${snapshot.taskCompletionRate}%，看板中仍有 ${snapshot.pendingHighPriorityCount} 项 P0/P1 任务未归档，建议优先清零关键路径阻塞项。`,
      actionText: '进入工作看板',
      actionPath: '/work',
    });
  } else {
    taskClause = '，当前 P0/P1 高优任务已全部清空。';
    rules.push({
      id: 'rule-work-clear',
      module: 'work',
      severity: 'positive',
      title: '高优待办已全部清零',
      summary: `今日任务完成率 ${snapshot.taskCompletionRate}%，所有 P0/P1 关键工作均已推进完毕，适合进行复盘与下阶段规划。`,
      actionText: '查看工作复盘',
      actionPath: '/work',
    });
  }

  // Rule 4: Habit streak & sleep health
  if (snapshot.sleepHours < 7) {
    rules.push({
      id: 'rule-life-sleep',
      module: 'life',
      severity: 'warning',
      title: `今日睡眠 ${snapshot.sleepHours}h 略低于建议值`,
      summary: `当前习惯已连续打卡 ${snapshot.habitStreakDays} 天，建议今晚尽量在 23:30 前入睡以保障次日专注力与恢复质量。`,
      actionText: '调整生活作息',
      actionPath: '/life',
    });
  } else {
    rules.push({
      id: 'rule-life-rhythm',
      module: 'life',
      severity: 'positive',
      title: `习惯已连续坚持 ${snapshot.habitStreakDays} 天`,
      summary: `今日睡眠 ${snapshot.sleepHours} 小时状态良好，稳定的作息与运动节奏正在持续放大工作与学习效率。`,
      actionText: '前往习惯打卡',
      actionPath: '/life',
    });
  }

  return {
    headline: `${studyClause}，${financeClause}${taskClause}`,
    rules,
    engineLabel: '本地规则引擎 v2.0（预留大模型 API 接口）',
  };
}
