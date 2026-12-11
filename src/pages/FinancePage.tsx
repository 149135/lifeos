import React, { useMemo, useState } from 'react';
import {
  CreditCard,
  Edit3,
  PiggyBank,
  Plus,
  Search,
  Trash2,
  Wallet,
} from 'lucide-react';
import {
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ModalDialog } from '../components/common/ModalDialog';
import { useFinanceStore, useUIStore } from '../store';
import type {
  AssetAccount,
  CategoryBudgets,
  ExpenseCategory,
  FinanceTransaction,
  IncomeCategory,
  TransactionType,
} from '../types/lifeos';
import { getShanghaiDateISO } from '../utils/dateTime';
import { allocatePercentagesLargestRemainder } from '../utils/math';

const EXPENSE_CATEGORIES: ExpenseCategory[] = ['餐饮', '交通', '学习', '娱乐', '其他'];
const INCOME_CATEGORIES: IncomeCategory[] = ['薪资', '理财收益', '兼职', '其他收入'];
const ASSET_KINDS: AssetAccount['kind'][] = ['现金', '基金', '股票', '定期', '其他'];

const ASSET_KIND_COLORS: Record<AssetAccount['kind'], string> = {
  现金: 'var(--color-work)',
  基金: 'var(--color-study)',
  股票: 'var(--color-finance)',
  定期: 'var(--color-life)',
  其他: 'var(--color-text-secondary)',
};

const CATEGORY_BAR_COLORS: Record<ExpenseCategory, string> = {
  餐饮: 'bg-brand',
  交通: 'bg-module-work',
  学习: 'bg-module-study',
  娱乐: 'bg-module-life',
  其他: 'bg-module-finance',
};

function formatMonthLabel(ym: string): string {
  const [y, m] = ym.split('-');
  if (!y || !m) return ym;
  return `${y}年${Number(m)}月`;
}

export const FinancePage: React.FC = () => {
  const transactions = useFinanceStore((s) => s.transactions);
  const assets = useFinanceStore((s) => s.assets);
  const liabilities = useFinanceStore((s) => s.liabilities);
  const monthlyBudget = useFinanceStore((s) => s.monthlyBudget);
  const categoryBudgets = useFinanceStore((s) => s.categoryBudgets);

  const addTransaction = useFinanceStore((s) => s.addTransaction);
  const updateTransaction = useFinanceStore((s) => s.updateTransaction);
  const deleteTransaction = useFinanceStore((s) => s.deleteTransaction);
  const addAsset = useFinanceStore((s) => s.addAsset);
  const updateAsset = useFinanceStore((s) => s.updateAsset);
  const deleteAsset = useFinanceStore((s) => s.deleteAsset);
  const setLiabilities = useFinanceStore((s) => s.setLiabilities);
  const setCategoryBudgets = useFinanceStore((s) => s.setCategoryBudgets);
  const touchSyncedAt = useUIStore((s) => s.touchSyncedAt);

  const todayISO = useMemo(() => getShanghaiDateISO(), []);
  const currentMonthYM = todayISO.slice(0, 7);

  // Filters
  const [monthFilter, setMonthFilter] = useState<string>(currentMonthYM);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [accountFilter, setAccountFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [trendRange, setTrendRange] = useState<'1y' | '3y' | 'all'>('1y');

  // Modal: Transaction Create / Edit
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<FinanceTransaction | null>(null);
  const [txType, setTxType] = useState<TransactionType>('expense');
  const [txCategory, setTxCategory] = useState<ExpenseCategory | IncomeCategory>('餐饮');
  const [txAmount, setTxAmount] = useState('');
  const [txAccount, setTxAccount] = useState('微信零钱');
  const [txDate, setTxDate] = useState(todayISO);
  const [txNote, setTxNote] = useState('');

  // Modal: Budget Settings
  const [budgetModalOpen, setBudgetModalOpen] = useState(false);
  const [budgetDraft, setBudgetDraft] = useState<Record<ExpenseCategory, string>>({
    餐饮: String(categoryBudgets['餐饮']),
    交通: String(categoryBudgets['交通']),
    学习: String(categoryBudgets['学习']),
    娱乐: String(categoryBudgets['娱乐']),
    其他: String(categoryBudgets['其他']),
  });

  // Modal: Assets & Liabilities Manager
  const [assetModalOpen, setAssetModalOpen] = useState(false);
  const [liabDraft, setLiabDraft] = useState(String(liabilities));
  const [newAssetName, setNewAssetName] = useState('');
  const [newAssetKind, setNewAssetKind] = useState<AssetAccount['kind']>('现金');
  const [newAssetBalance, setNewAssetBalance] = useState('');

  // Available months & accounts for filter dropdowns
  const { availableMonths, availableAccounts } = useMemo(() => {
    const monthSet = new Set<string>([currentMonthYM]);
    const accSet = new Set<string>();
    transactions.forEach((t) => {
      if (t.date.length >= 7) monthSet.add(t.date.slice(0, 7));
      if (t.account) accSet.add(t.account);
    });
    return {
      availableMonths: Array.from(monthSet).sort((a, b) => b.localeCompare(a)),
      availableAccounts: Array.from(accSet),
    };
  }, [transactions, currentMonthYM]);

  // Core KPIs (synced with Overview!)
  const {
    currentMonthIncome,
    currentMonthExpense,
    totalAssets,
    netWorth,
    savingsRate,
    activeMonthIncome,
    activeMonthExpense,
    budgetUsedPercent,
    budgetRemaining,
    categorySpentMap,
    assetSlices,
    trendPoints,
    trendAnnualGrowth,
  } = useMemo(() => {
    const currMonthTxs = transactions.filter((t) => t.date.startsWith(currentMonthYM));
    const currInc = currMonthTxs
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + t.amount, 0);
    const currExp = currMonthTxs
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0);
    const currBal = currInc - currExp;

    const baseAssets = assets.reduce((s, a) => s + a.balance, 0);
    const totAssets = baseAssets + currBal;
    const netW = totAssets - liabilities;
    const savRate = currInc > 0 ? Number(((currBal / currInc) * 100).toFixed(1)) : 0;

    // Selected month stats (for budget panel & summary badge)
    const scopeTxs =
      monthFilter === 'all'
        ? currMonthTxs
        : transactions.filter((t) => t.date.startsWith(monthFilter));
    const actInc = scopeTxs
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + t.amount, 0);
    const actExp = scopeTxs
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0);

    const spentByCat: Record<ExpenseCategory, number> = {
      餐饮: 0,
      交通: 0,
      学习: 0,
      娱乐: 0,
      其他: 0,
    };
    scopeTxs
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        if (t.category in spentByCat) {
          spentByCat[t.category as ExpenseCategory] += t.amount;
        } else {
          spentByCat['其他'] += t.amount;
        }
      });

    const usedPct =
      monthlyBudget > 0 ? Math.round((actExp / monthlyBudget) * 100) : 0;
    const remaining = monthlyBudget - actExp;

    // Asset allocation grouped by kind using Largest Remainder Method (always sums to 100%)
    const kindTotals = new Map<AssetAccount['kind'], number>();
    ASSET_KINDS.forEach((k) => kindTotals.set(k, 0));
    assets.forEach((a) => {
      kindTotals.set(a.kind, (kindTotals.get(a.kind) || 0) + a.balance);
    });
    // Add live cashflow delta into 现金 so donut sum equals totalAssets
    kindTotals.set('现金', Math.max(0, (kindTotals.get('现金') || 0) + currBal));
    const kindValues = ASSET_KINDS.map((kind) => kindTotals.get(kind) || 0);
    const kindPercents = allocatePercentagesLargestRemainder(kindValues);
    const slices = ASSET_KINDS.map((kind, idx) => ({
      kind,
      value: kindValues[idx],
      percent: kindPercents[idx],
      colorVar: ASSET_KIND_COLORS[kind],
    }));

    // Net worth trend curves ending at live netWorth
    const points1Y = Array.from({ length: 12 }, (_, i) => {
      const ratio = 0.75 + (i / 11) * 0.25;
      const wave = i === 11 ? 0 : Math.sin(i * 0.9) * 1600;
      return {
        label: `${i + 1}月`,
        netWorth: i === 11 ? netW : Math.round(netW * ratio + wave),
      };
    });
    const points3Y = [
      { label: '2024 Q1', netWorth: Math.round(netW * 0.45) },
      { label: '2024 Q3', netWorth: Math.round(netW * 0.56) },
      { label: '2025 Q1', netWorth: Math.round(netW * 0.68) },
      { label: '2025 Q3', netWorth: Math.round(netW * 0.79) },
      { label: '2026 Q1', netWorth: Math.round(netW * 0.89) },
      { label: '2026 Q4', netWorth: netW },
    ];
    const pointsAll = [
      { label: '2022', netWorth: Math.round(netW * 0.24) },
      { label: '2023', netWorth: Math.round(netW * 0.42) },
      { label: '2024', netWorth: Math.round(netW * 0.62) },
      { label: '2025', netWorth: Math.round(netW * 0.81) },
      { label: '2026', netWorth: netW },
    ];
    const activePoints =
      trendRange === '1y' ? points1Y : trendRange === '3y' ? points3Y : pointsAll;
    const growth = activePoints[activePoints.length - 1].netWorth - activePoints[0].netWorth;

    return {
      currentMonthIncome: currInc,
      currentMonthExpense: currExp,
      totalAssets: totAssets,
      netWorth: netW,
      savingsRate: savRate,
      activeMonthIncome: actInc,
      activeMonthExpense: actExp,
      budgetUsedPercent: usedPct,
      budgetRemaining: remaining,
      categorySpentMap: spentByCat,
      assetSlices: slices,
      trendPoints: activePoints,
      trendAnnualGrowth: growth,
    };
  }, [transactions, assets, liabilities, monthlyBudget, currentMonthYM, monthFilter, trendRange]);

  // Filtered Transaction Table rows
  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...transactions]
      .filter((tx) => {
        if (monthFilter !== 'all' && !tx.date.startsWith(monthFilter)) return false;
        if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
        if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
        if (accountFilter !== 'all' && tx.account !== accountFilter) return false;
        if (q) {
          return (
            tx.note.toLowerCase().includes(q) ||
            tx.category.toLowerCase().includes(q) ||
            tx.account.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [transactions, monthFilter, categoryFilter, typeFilter, accountFilter, searchQuery]);

  // Handlers: Transaction Modal
  const openNewTxModal = () => {
    setEditingTx(null);
    setTxType('expense');
    setTxCategory('餐饮');
    setTxAmount('');
    setTxAccount('微信零钱');
    setTxDate(todayISO);
    setTxNote('');
    setTxModalOpen(true);
  };

  const openEditTxModal = (tx: FinanceTransaction) => {
    setEditingTx(tx);
    setTxType(tx.type);
    setTxCategory(tx.category);
    setTxAmount(String(tx.amount));
    setTxAccount(tx.account);
    setTxDate(tx.date);
    setTxNote(tx.note);
    setTxModalOpen(true);
  };

  const handleSaveTx = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(txAmount);
    if (!numericAmount || numericAmount <= 0) return;
    if (editingTx) {
      updateTransaction(editingTx.id, {
        type: txType,
        category: txCategory,
        amount: numericAmount,
        account: txAccount.trim() || '招商银行',
        date: txDate,
        note: txNote.trim() || `${txCategory}${txType === 'income' ? '入账' : '消费'}`,
      });
    } else {
      addTransaction({
        type: txType,
        category: txCategory,
        amount: numericAmount,
        account: txAccount,
        date: txDate,
        note: txNote,
      });
    }
    touchSyncedAt();
    setTxModalOpen(false);
  };

  const openBudgetModal = () => {
    setBudgetDraft({
      餐饮: String(categoryBudgets['餐饮']),
      交通: String(categoryBudgets['交通']),
      学习: String(categoryBudgets['学习']),
      娱乐: String(categoryBudgets['娱乐']),
      其他: String(categoryBudgets['其他']),
    });
    setBudgetModalOpen(true);
  };

  const handleSaveBudgets = (e: React.FormEvent) => {
    e.preventDefault();
    const next: CategoryBudgets = {
      餐饮: Math.max(100, Number(budgetDraft['餐饮']) || 2000),
      交通: Math.max(100, Number(budgetDraft['交通']) || 1000),
      学习: Math.max(100, Number(budgetDraft['学习']) || 1000),
      娱乐: Math.max(100, Number(budgetDraft['娱乐']) || 1000),
      其他: Math.max(100, Number(budgetDraft['其他']) || 3000),
    };
    setCategoryBudgets(next);
    touchSyncedAt();
    setBudgetModalOpen(false);
  };

  const openAssetModal = () => {
    setLiabDraft(String(liabilities));
    setNewAssetName('');
    setNewAssetKind('现金');
    setNewAssetBalance('');
    setAssetModalOpen(true);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-module-finance shrink-0" />
            <h1 className="text-[22px] leading-7 font-bold text-ink">理财详情</h1>
          </div>
          <p className="text-[13px] text-muted mt-1">
            资产全景、收支流水（按月份/分类多维筛选）与月度预算追踪
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <select
            aria-label="选择统计月份"
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className="h-9 px-3 rounded-control bg-surface border border-line text-[13px] font-medium text-ink focus:outline-none focus:border-brand"
          >
            <option value="all">全部月份</option>
            {availableMonths.map((ym) => (
              <option key={ym} value={ym}>
                {formatMonthLabel(ym)}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={openNewTxModal}
            className="h-9 px-4 rounded-control bg-brand hover:opacity-95 text-white text-[13px] font-medium inline-flex items-center gap-1.5 transition-opacity whitespace-nowrap"
          >
            <Plus className="w-4 h-4 stroke-[2]" />
            <span>记一笔</span>
          </button>
        </div>
      </div>

      {/* Top 4 Asset & Savings KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={openAssetModal}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && openAssetModal()}
          className="bg-surface border border-line rounded-card p-5 shadow-card hover:border-brand/50 transition-colors cursor-pointer flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-muted">总资产</span>
            <div className="w-8 h-8 rounded-control bg-brand-soft text-brand-deep flex items-center justify-center">
              <Wallet className="w-4 h-4 stroke-[1.75]" />
            </div>
          </div>
          <div>
            <div className="text-[28px] leading-9 font-bold text-ink tabular-num">
              ¥ {totalAssets.toLocaleString('zh-CN')}
            </div>
            <p className="text-[12px] text-status-success mt-1 tabular-num">
              点击管理 {assets.length} 个资产账户
            </p>
          </div>
        </div>

        <div
          onClick={openAssetModal}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && openAssetModal()}
          className="bg-surface border border-line rounded-card p-5 shadow-card hover:border-status-danger/50 transition-colors cursor-pointer flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-muted">总负债</span>
            <div className="w-8 h-8 rounded-control bg-status-danger/12 text-status-danger flex items-center justify-center">
              <CreditCard className="w-4 h-4 stroke-[1.75]" />
            </div>
          </div>
          <div>
            <div className="text-[28px] leading-9 font-bold text-ink tabular-num">
              ¥ {liabilities.toLocaleString('zh-CN')}
            </div>
            <p className="text-[12px] text-muted mt-1">房贷 / 分期待还（可编辑）</p>
          </div>
        </div>

        <div className="bg-surface border border-brand/30 rounded-card p-5 shadow-card flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-muted">净资产</span>
            <div className="w-8 h-8 rounded-control bg-brand text-white flex items-center justify-center">
              <Wallet className="w-4 h-4 stroke-[1.75]" />
            </div>
          </div>
          <div>
            <div className="text-[28px] leading-9 font-bold text-brand tabular-num">
              ¥ {netWorth.toLocaleString('zh-CN')}
            </div>
            <p className="text-[12px] text-status-success mt-1 tabular-num">
              与总览控制台净值实时一致
            </p>
          </div>
        </div>

        <div className="bg-surface border border-line rounded-card p-5 shadow-card flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-muted">本月储蓄率</span>
            <div className="w-8 h-8 rounded-control bg-module-life/12 text-module-life flex items-center justify-center">
              <PiggyBank className="w-4 h-4 stroke-[1.75]" />
            </div>
          </div>
          <div>
            <div className="text-[28px] leading-9 font-bold text-ink tabular-num">
              {savingsRate}%
            </div>
            <p
              className={`text-[12px] mt-1 tabular-num ${
                savingsRate >= 35 ? 'text-status-success' : 'text-status-warning'
              }`}
            >
              {savingsRate >= 35 ? '已超过目标 35%' : '距离目标 35% 还需控制支出'}
            </p>
          </div>
        </div>
      </section>

      {/* Middle Row: 12-Month Net Worth Trend (Left 8) + Asset Allocation Donut (Right 4) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-8 bg-surface border border-line rounded-card p-5 shadow-card flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-semibold text-ink">近 12 个月资产净值趋势</h2>
              <p className="text-[12px] text-muted mt-0.5 tabular-num">
                区间净增长{' '}
                <span className="text-status-success font-medium">
                  +¥ {Math.max(0, trendAnnualGrowth).toLocaleString('zh-CN')}
                </span>
              </p>
            </div>
            <div className="inline-flex rounded-control bg-subtle p-0.5 text-[12px]">
              {(
                [
                  { key: '1y', label: '近1年' },
                  { key: '3y', label: '近3年' },
                  { key: 'all', label: '全部' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setTrendRange(tab.key)}
                  className={`px-3 py-1 rounded-[6px] transition-colors ${
                    trendRange === tab.key
                      ? 'bg-surface text-ink font-medium shadow-sm'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendPoints} margin={{ top: 12, right: 16, left: 16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  padding={{ left: 12, right: 12 }}
                  tick={{ fill: 'var(--color-text-secondary)', fontSize: 11 }}
                />
                <YAxis
                  hide
                  domain={['dataMin - 10000', 'dataMax + 10000']}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: 'var(--color-text-primary)',
                  }}
                  formatter={(value: number) => [`¥ ${value.toLocaleString('zh-CN')}`, '资产净值']}
                />
                <Line
                  type="monotone"
                  dataKey="netWorth"
                  stroke="var(--color-primary)"
                  strokeWidth={2.4}
                  dot={{ r: 3.5, fill: 'var(--color-primary)', stroke: 'var(--color-surface)', strokeWidth: 1.5 }}
                  activeDot={{ r: 5, fill: 'var(--color-primary)' }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Asset Allocation Donut */}
        <section className="lg:col-span-4 bg-surface border border-line rounded-card p-5 shadow-card flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-[16px] font-semibold text-ink">资产配置</h2>
              <p className="text-[12px] text-muted mt-0.5">多元化组合健康评估</p>
            </div>
            <button
              type="button"
              onClick={openAssetModal}
              className="text-[12px] font-medium text-brand-deep hover:underline shrink-0"
            >
              管理资产
            </button>
          </div>

          <div className="relative h-44 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={assetSlices}
                  dataKey="value"
                  nameKey="kind"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={74}
                  paddingAngle={2}
                  stroke="none"
                  isAnimationActive={false}
                >
                  {assetSlices.map((s) => (
                    <Cell key={s.kind} fill={s.colorVar} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: 'var(--color-text-primary)',
                  }}
                  formatter={(value: number) => [`¥ ${value.toLocaleString('zh-CN')}`, '资产']}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[11px] text-muted">总资产</span>
              <span className="text-[15px] font-bold text-ink tabular-num mt-0.5">
                ¥ {totalAssets.toLocaleString('zh-CN')}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5 text-[12px]">
            {assetSlices.map((s) => (
              <div key={s.kind} className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-muted">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: s.colorVar }}
                  />
                  {s.kind}
                </span>
                <span className="tabular-num text-ink font-medium">
                  <span className="text-muted mr-2">{s.percent}%</span>· ¥{' '}
                  {s.value.toLocaleString('zh-CN')}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Bottom Row: Transactions Table (Left 8) + Monthly Category Budgets (Right 4) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Transactions Table */}
        <section className="lg:col-span-8 bg-surface border border-line rounded-card p-5 shadow-card flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-[16px] font-semibold text-ink">收支流水</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-subtle text-[12px] text-muted tabular-num">
                {monthFilter === 'all' ? '本月' : formatMonthLabel(monthFilter)}收入 ¥
                {(monthFilter === 'all' ? currentMonthIncome : activeMonthIncome).toLocaleString(
                  'zh-CN',
                )}{' '}
                · 支出 ¥
                {(monthFilter === 'all' ? currentMonthExpense : activeMonthExpense).toLocaleString(
                  'zh-CN',
                )}
              </span>
            </div>

            <button
              type="button"
              onClick={openNewTxModal}
              className="h-8 px-3.5 rounded-control bg-brand hover:opacity-95 text-white text-[12px] font-medium inline-flex items-center gap-1 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2]" />
              <span>记一笔</span>
            </button>
          </div>

          {/* Multi-dimensional Filter Controls: Month + Category + Type + Account + Search */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="按月份筛选流水"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="h-8 px-2.5 rounded-control bg-canvas border border-line text-[12px] text-ink focus:outline-none focus:border-brand"
            >
              <option value="all">全部月份</option>
              {availableMonths.map((ym) => (
                <option key={ym} value={ym}>
                  {formatMonthLabel(ym)}
                </option>
              ))}
            </select>

            <select
              aria-label="按分类筛选流水"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-8 px-2.5 rounded-control bg-canvas border border-line text-[12px] text-ink focus:outline-none focus:border-brand"
            >
              <option value="all">全部分类</option>
              <optgroup label="支出分类">
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </optgroup>
              <optgroup label="收入分类">
                {INCOME_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </optgroup>
            </select>

            <select
              aria-label="按收支类型筛选"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'all' | TransactionType)}
              className="h-8 px-2.5 rounded-control bg-canvas border border-line text-[12px] text-ink focus:outline-none focus:border-brand"
            >
              <option value="all">全部类型</option>
              <option value="expense">仅支出</option>
              <option value="income">仅收入</option>
            </select>

            <select
              aria-label="按账户筛选"
              value={accountFilter}
              onChange={(e) => setAccountFilter(e.target.value)}
              className="h-8 px-2.5 rounded-control bg-canvas border border-line text-[12px] text-ink focus:outline-none focus:border-brand"
            >
              <option value="all">全部账户</option>
              {availableAccounts.map((acc) => (
                <option key={acc} value={acc}>
                  {acc}
                </option>
              ))}
            </select>

            <div className="relative flex-1 min-w-[150px]">
              <Search className="w-3.5 h-3.5 text-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索备注或账户..."
                className="h-8 w-full pl-8 pr-3 rounded-control bg-canvas border border-line text-[12px] text-ink placeholder:text-muted focus:outline-none focus:border-brand"
              />
            </div>
          </div>

          {/* Transaction Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[580px] border-collapse">
              <thead>
                <tr className="border-b border-line text-[12px] text-muted">
                  <th className="text-left font-medium py-2.5 pr-3">日期</th>
                  <th className="text-left font-medium py-2.5 px-2">分类标签</th>
                  <th className="text-left font-medium py-2.5 px-2">备注</th>
                  <th className="text-left font-medium py-2.5 px-2">账户</th>
                  <th className="text-right font-medium py-2.5 px-2">金额</th>
                  <th className="text-right font-medium py-2.5 pl-2 w-16">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-[13px]">
                {filteredTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-muted">
                      当前筛选条件下暂无收支记录，可切换月份/分类或点击「+ 记一笔」。
                    </td>
                  </tr>
                ) : (
                  filteredTransactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-canvas/70 transition-colors">
                      <td className="py-3 pr-3 text-[12px] text-muted tabular-num whitespace-nowrap">
                        {tx.date}
                      </td>
                      <td className="py-3 px-2 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-medium ${
                            tx.type === 'income'
                              ? 'bg-status-success/12 text-status-success'
                              : 'bg-brand-soft text-brand-deep'
                          }`}
                        >
                          {tx.category}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-ink max-w-[220px] truncate">{tx.note}</td>
                      <td className="py-3 px-2 text-[12px] text-muted whitespace-nowrap">
                        {tx.account}
                      </td>
                      <td
                        className={`py-3 px-2 text-right font-semibold tabular-num whitespace-nowrap ${
                          tx.type === 'income' ? 'text-status-success' : 'text-ink'
                        }`}
                      >
                        {tx.type === 'income' ? '+' : '-'}¥{tx.amount.toLocaleString('zh-CN')}
                      </td>
                      <td className="py-3 pl-2 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => openEditTxModal(tx)}
                            aria-label={`编辑流水 ${tx.note}`}
                            className="p-1 rounded text-muted hover:text-ink hover:bg-subtle"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              deleteTransaction(tx.id);
                              touchSyncedAt();
                            }}
                            aria-label={`删除流水 ${tx.note}`}
                            className="p-1 rounded text-muted hover:text-status-danger hover:bg-subtle"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Monthly Category Budget Progress */}
        <section className="lg:col-span-4 bg-surface border border-line rounded-card p-5 shadow-card flex flex-col justify-between gap-5">
          <div className="flex flex-col gap-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-[16px] font-semibold text-ink">月度预算进度条</h2>
                <p className="text-[12px] text-muted mt-0.5 tabular-num">
                  {budgetRemaining >= 0
                    ? `本月剩余额度 ¥${budgetRemaining.toLocaleString('zh-CN')}`
                    : `本月已超支 ¥${Math.abs(budgetRemaining).toLocaleString('zh-CN')}`}
                </p>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold tabular-num ${
                  budgetUsedPercent >= 90
                    ? 'bg-status-danger/12 text-status-danger'
                    : 'bg-brand-soft text-brand-deep'
                }`}
              >
                已用 {budgetUsedPercent}%
              </span>
            </div>

            <div className="flex flex-col gap-4">
              {EXPENSE_CATEGORIES.map((cat) => {
                const spent = categorySpentMap[cat] || 0;
                const limit = categoryBudgets[cat] || 1000;
                const pct = Math.min(100, Math.round((spent / Math.max(1, limit)) * 100));
                const isOver = spent > limit;
                return (
                  <div key={cat} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2 text-[12px]">
                      <div className="flex items-center gap-1.5">
                        <span className="font-medium text-ink">{cat}</span>
                        {isOver && (
                          <span className="px-1.5 py-0.2 rounded bg-status-danger/12 text-status-danger text-[10px] font-semibold">
                            超支警告
                          </span>
                        )}
                      </div>
                      <span
                        className={`tabular-num font-medium ${
                          isOver ? 'text-status-danger' : 'text-muted'
                        }`}
                      >
                        ¥{spent.toLocaleString('zh-CN')} / ¥{limit.toLocaleString('zh-CN')}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-track rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isOver ? 'bg-status-danger' : CATEGORY_BAR_COLORS[cat]
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={openBudgetModal}
            className="w-full pt-3 border-t border-line text-[13px] font-medium text-brand-deep hover:underline text-center"
          >
            调整月度预算方案 →
          </button>
        </section>
      </div>

      {/* Modal: Create / Edit Transaction */}
      <ModalDialog
        open={txModalOpen}
        title={editingTx ? '编辑收支流水' : '新增收支记录'}
        subtitle="提交后同步更新净资产、储蓄率、月度预算及总览理财模块"
        onClose={() => setTxModalOpen(false)}
      >
        <form onSubmit={handleSaveTx} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-2 p-1 rounded-control bg-subtle">
            <button
              type="button"
              onClick={() => {
                setTxType('expense');
                setTxCategory('餐饮');
              }}
              className={`h-8 rounded-[6px] text-[13px] font-medium transition-colors ${
                txType === 'expense'
                  ? 'bg-surface text-ink shadow-sm'
                  : 'text-muted hover:text-ink'
              }`}
            >
              支出
            </button>
            <button
              type="button"
              onClick={() => {
                setTxType('income');
                setTxCategory('薪资');
              }}
              className={`h-8 rounded-[6px] text-[13px] font-medium transition-colors ${
                txType === 'income'
                  ? 'bg-surface text-ink shadow-sm'
                  : 'text-muted hover:text-ink'
              }`}
            >
              收入
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              金额（元）
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                autoFocus
                value={txAmount}
                onChange={(e) => setTxAmount(e.target.value)}
                placeholder="0.00"
                className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink tabular-num focus:outline-none focus:border-brand"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              分类
              <select
                value={txCategory}
                onChange={(e) =>
                  setTxCategory(e.target.value as ExpenseCategory | IncomeCategory)
                }
                className="h-9 px-2.5 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
              >
                {(txType === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              交易日期
              <input
                type="date"
                required
                value={txDate}
                onChange={(e) => setTxDate(e.target.value)}
                className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink tabular-num focus:outline-none focus:border-brand"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              支付 / 收款账户
              <input
                type="text"
                value={txAccount}
                onChange={(e) => setTxAccount(e.target.value)}
                placeholder="微信零钱 / 招商银行"
                className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
            备注说明
            <input
              type="text"
              value={txNote}
              onChange={(e) => setTxNote(e.target.value)}
              placeholder="例如：工作日午餐与手冲咖啡"
              className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
            />
          </label>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setTxModalOpen(false)}
              className="h-9 px-4 rounded-control border border-line text-[13px] text-muted hover:text-ink hover:bg-subtle"
            >
              取消
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-control bg-brand text-white text-[13px] font-medium hover:opacity-95"
            >
              {editingTx ? '保存修改' : '记录流水'}
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Modal: Edit Category Budgets */}
      <ModalDialog
        open={budgetModalOpen}
        title="调整月度预算方案"
        subtitle="总月度预算将按分类自动汇总，并同步更新总览 AI 洞察与预算进度"
        onClose={() => setBudgetModalOpen(false)}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSaveBudgets} className="flex flex-col gap-3.5">
          {EXPENSE_CATEGORIES.map((cat) => (
            <label
              key={cat}
              className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-control bg-canvas border border-line text-[13px]"
            >
              <span className="font-medium text-ink">{cat}月度预算</span>
              <div className="flex items-center gap-1">
                <span className="text-muted">¥</span>
                <input
                  type="number"
                  min="100"
                  step="50"
                  value={budgetDraft[cat]}
                  onChange={(e) =>
                    setBudgetDraft((prev) => ({ ...prev, [cat]: e.target.value }))
                  }
                  className="w-28 h-8 px-2.5 rounded bg-surface border border-line text-right text-ink tabular-num focus:outline-none focus:border-brand"
                />
              </div>
            </label>
          ))}
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setBudgetModalOpen(false)}
              className="h-9 px-4 rounded-control border border-line text-[13px] text-muted hover:text-ink hover:bg-subtle"
            >
              取消
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-control bg-brand text-white text-[13px] font-medium hover:opacity-95"
            >
              保存预算
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Modal: Manage Assets & Liabilities */}
      <ModalDialog
        open={assetModalOpen}
        title="管理资产账户与负债"
        subtitle="调整基础账户余额与待还负债，实时更新净资产全景"
        onClose={() => setAssetModalOpen(false)}
      >
        <div className="flex flex-col gap-5">
          {/* Liabilities */}
          <div className="flex items-center justify-between gap-3 p-3.5 rounded-control bg-canvas border border-line">
            <div>
              <div className="text-[13px] font-semibold text-ink">总负债金额（元）</div>
              <div className="text-[11px] text-muted">包含房贷、信用卡分期等</div>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="0"
                value={liabDraft}
                onChange={(e) => setLiabDraft(e.target.value)}
                className="w-28 h-8 px-2.5 rounded bg-surface border border-line text-right text-[13px] text-ink tabular-num"
              />
              <button
                type="button"
                onClick={() => {
                  setLiabilities(Number(liabDraft) || 0);
                  touchSyncedAt();
                }}
                className="h-8 px-3 rounded bg-brand text-white text-[12px] font-medium"
              >
                更新
              </button>
            </div>
          </div>

          {/* Existing Assets */}
          <div className="flex flex-col gap-2">
            <div className="text-[12px] font-semibold text-muted">现有资产账户</div>
            {assets.map((acc) => (
              <div
                key={acc.id}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-control bg-canvas border border-line text-[13px]"
              >
                <div className="min-w-0">
                  <div className="font-medium text-ink truncate">{acc.name}</div>
                  <div className="text-[11px] text-muted">{acc.kind}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <input
                    type="number"
                    min="0"
                    value={acc.balance}
                    onChange={(e) => {
                      updateAsset(acc.id, { balance: Number(e.target.value) || 0 });
                      touchSyncedAt();
                    }}
                    className="w-28 h-8 px-2 rounded bg-surface border border-line text-right text-[13px] text-ink tabular-num"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      deleteAsset(acc.id);
                      touchSyncedAt();
                    }}
                    aria-label={`删除账户 ${acc.name}`}
                    className="p-1.5 rounded text-muted hover:text-status-danger hover:bg-surface"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Add New Asset */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newAssetName.trim() || !newAssetBalance) return;
              addAsset({
                name: newAssetName,
                kind: newAssetKind,
                balance: Number(newAssetBalance) || 0,
              });
              setNewAssetName('');
              setNewAssetBalance('');
              touchSyncedAt();
            }}
            className="flex flex-col gap-2.5 pt-3 border-t border-line"
          >
            <div className="text-[12px] font-semibold text-muted">新增资产账户</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                required
                value={newAssetName}
                onChange={(e) => setNewAssetName(e.target.value)}
                placeholder="账户名称"
                className="h-8 px-2.5 rounded-control bg-canvas border border-line text-[12px] text-ink"
              />
              <select
                value={newAssetKind}
                onChange={(e) => setNewAssetKind(e.target.value as AssetAccount['kind'])}
                className="h-8 px-2 rounded-control bg-canvas border border-line text-[12px] text-ink"
              >
                {ASSET_KINDS.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
              <div className="flex gap-1.5">
                <input
                  type="number"
                  min="0"
                  required
                  value={newAssetBalance}
                  onChange={(e) => setNewAssetBalance(e.target.value)}
                  placeholder="余额"
                  className="h-8 w-full px-2 rounded-control bg-canvas border border-line text-[12px] text-ink tabular-num"
                />
                <button
                  type="submit"
                  className="h-8 px-3 rounded-control bg-brand text-white text-[12px] font-medium shrink-0"
                >
                  添加
                </button>
              </div>
            </div>
          </form>
        </div>
      </ModalDialog>
    </div>
  );
};
