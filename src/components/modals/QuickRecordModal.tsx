import React, { useEffect, useState } from 'react';
import { BookOpen, CheckSquare, PenLine, Wallet, X } from 'lucide-react';
import { getShanghaiDateISO } from '../../utils/dateTime';
import {
  useFinanceStore,
  useHabitStore,
  useStudyStore,
  useTaskStore,
  useUIStore,
} from '../../store';
import type {
  DailyHealthRecord,
  ExpenseCategory,
  IncomeCategory,
  QuickRecordTab,
  TaskPriority,
  TransactionType,
} from '../../types/lifeos';

export interface QuickRecordModalProps {
  readonly className?: string;
}

const TABS: ReadonlyArray<{
  key: QuickRecordTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { key: 'task', label: '添加任务', icon: CheckSquare },
  { key: 'finance', label: '记一笔账', icon: Wallet },
  { key: 'study', label: '学习打卡', icon: BookOpen },
  { key: 'journal', label: '写日记', icon: PenLine },
];

const EXPENSE_CATEGORIES: ReadonlyArray<ExpenseCategory> = [
  '餐饮',
  '交通',
  '学习',
  '娱乐',
  '其他',
];
const INCOME_CATEGORIES: ReadonlyArray<IncomeCategory> = [
  '薪资',
  '理财收益',
  '兼职',
  '其他收入',
];
const MOOD_OPTIONS: ReadonlyArray<DailyHealthRecord['mood']> = [
  '开心',
  '良好',
  '平静',
  '一般',
  '疲惫',
];

export const QuickRecordModal: React.FC<QuickRecordModalProps> = () => {
  const isOpen = useUIStore((s) => s.quickRecordOpen);
  const activeTab = useUIStore((s) => s.quickRecordTab);
  const openQuickRecord = useUIStore((s) => s.openQuickRecord);
  const closeQuickRecord = useUIStore((s) => s.closeQuickRecord);
  const touchSyncedAt = useUIStore((s) => s.touchSyncedAt);

  const projects = useTaskStore((s) => s.projects);
  const addTask = useTaskStore((s) => s.addTask);
  const studyItems = useStudyStore((s) => s.items);
  const addStudyLog = useStudyStore((s) => s.addStudyLog);
  const addTransaction = useFinanceStore((s) => s.addTransaction);
  const addJournal = useHabitStore((s) => s.addJournal);

  const todayISO = getShanghaiDateISO();

  // Task form state
  const [taskTitle, setTaskTitle] = useState('');
  const [taskPriority, setTaskPriority] = useState<TaskPriority>('P1');
  const [taskDueTime, setTaskDueTime] = useState('18:00');
  const [taskProjectId, setTaskProjectId] = useState(projects[0]?.id || 'proj-lifeos');

  // Finance form state
  const [txType, setTxType] = useState<TransactionType>('expense');
  const [txAmount, setTxAmount] = useState('');
  const [txCategory, setTxCategory] = useState<ExpenseCategory | IncomeCategory>('餐饮');
  const [txAccount, setTxAccount] = useState('微信零钱');
  const [txNote, setTxNote] = useState('');
  const [txDate, setTxDate] = useState(todayISO);

  // Study form state
  const [studyTopic, setStudyTopic] = useState('');
  const [studyHours, setStudyHours] = useState('1.5');
  const [studyCourseId, setStudyCourseId] = useState(studyItems[0]?.id || '');
  const [studyNote, setStudyNote] = useState('');
  const [studyDate, setStudyDate] = useState(todayISO);

  // Journal form state
  const [journalTitle, setJournalTitle] = useState('');
  const [journalSummary, setJournalSummary] = useState('');
  const [journalMood, setJournalMood] = useState<DailyHealthRecord['mood']>('良好');
  const [journalWeather, setJournalWeather] = useState('晴 15°C');
  const [journalSleep, setJournalSleep] = useState('');
  const [journalSteps, setJournalSteps] = useState('');

  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeQuickRecord();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, closeQuickRecord]);

  useEffect(() => {
    setTxCategory(txType === 'expense' ? '餐饮' : '薪资');
  }, [txType]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (activeTab === 'task') {
      if (!taskTitle.trim()) {
        setErrorMsg('请输入任务标题');
        return;
      }
      addTask({
        title: taskTitle,
        priority: taskPriority,
        dueTime: taskDueTime,
        dueDate: todayISO,
        projectId: taskProjectId,
      });
      setTaskTitle('');
    } else if (activeTab === 'finance') {
      const amount = Number(txAmount);
      if (!amount || amount <= 0) {
        setErrorMsg('请输入大于 0 的有效金额');
        return;
      }
      addTransaction({
        type: txType,
        category: txCategory,
        amount,
        account: txAccount,
        note: txNote,
        date: txDate,
      });
      setTxAmount('');
      setTxNote('');
    } else if (activeTab === 'study') {
      const hours = Number(studyHours);
      if (!studyTopic.trim()) {
        setErrorMsg('请输入本次学习主题');
        return;
      }
      if (!hours || hours < 0.5) {
        setErrorMsg('请输入不小于 0.5 小时的学习时长');
        return;
      }
      addStudyLog({
        topic: studyTopic,
        hours,
        date: studyDate,
        courseId: studyCourseId || undefined,
        note: studyNote,
      });
      setStudyTopic('');
      setStudyNote('');
    } else if (activeTab === 'journal') {
      if (!journalTitle.trim() || !journalSummary.trim()) {
        setErrorMsg('请填写日记标题和正文内容');
        return;
      }
      addJournal({
        title: journalTitle,
        summary: journalSummary,
        mood: journalMood,
        weather: journalWeather,
        date: todayISO,
        sleepHours: journalSleep ? Number(journalSleep) : undefined,
        steps: journalSteps ? Number(journalSteps) : undefined,
      });
      setJournalTitle('');
      setJournalSummary('');
      setJournalSleep('');
      setJournalSteps('');
    }

    touchSyncedAt();
    closeQuickRecord();
  };

  const inputCls =
    'w-full h-9 bg-subtle border border-line focus:border-brand focus:outline-none rounded-control px-3 text-[13px] text-ink transition-colors';
  const labelCls = 'block text-[12px] font-medium text-muted mb-1';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-record-title"
      className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
      onClick={closeQuickRecord}
    >
      <div
        className="w-full max-w-lg bg-surface border border-line rounded-card shadow-popover overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-line flex items-center justify-between">
          <h2 id="quick-record-title" className="text-[16px] font-semibold text-ink">
            快速记录
          </h2>
          <button
            type="button"
            aria-label="关闭弹窗"
            onClick={closeQuickRecord}
            className="w-8 h-8 rounded-control flex items-center justify-center text-muted hover:text-ink hover:bg-subtle transition-colors"
          >
            <X className="w-4 h-4 stroke-[1.5]" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="px-5 pt-3 flex items-center gap-1.5 border-b border-line pb-3">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setErrorMsg('');
                  openQuickRecord(tab.key);
                }}
                className={`flex-1 py-2 px-2 rounded-control text-[13px] font-medium flex items-center justify-center gap-1.5 transition-colors ${
                  active
                    ? 'bg-brand-soft text-brand-deep border border-insight-border'
                    : 'text-muted hover:bg-subtle hover:text-ink border border-transparent'
                }`}
              >
                <Icon className="w-3.5 h-3.5 stroke-[1.75]" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4">
          {activeTab === 'task' && (
            <>
              <div>
                <label htmlFor="qr-task-title" className={labelCls}>
                  任务标题
                </label>
                <input
                  id="qr-task-title"
                  type="text"
                  autoFocus
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="例如：完成季度目标复盘文档"
                  className={inputCls}
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label htmlFor="qr-task-priority" className={labelCls}>
                    优先级
                  </label>
                  <select
                    id="qr-task-priority"
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value as TaskPriority)}
                    className={inputCls}
                  >
                    <option value="P0">P0 紧急</option>
                    <option value="P1">P1 高优</option>
                    <option value="P2">P2 普通</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="qr-task-time" className={labelCls}>
                    截止时间
                  </label>
                  <input
                    id="qr-task-time"
                    type="time"
                    value={taskDueTime}
                    onChange={(e) => setTaskDueTime(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="qr-task-proj" className={labelCls}>
                    所属项目
                  </label>
                  <select
                    id="qr-task-proj"
                    value={taskProjectId}
                    onChange={(e) => setTaskProjectId(e.target.value)}
                    className={inputCls}
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}

          {activeTab === 'finance' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className={labelCls}>收支类型</span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setTxType('expense')}
                      className={`h-9 rounded-control text-[13px] font-medium border transition-colors ${
                        txType === 'expense'
                          ? 'bg-brand text-white border-brand'
                          : 'bg-subtle text-muted border-line'
                      }`}
                    >
                      支出
                    </button>
                    <button
                      type="button"
                      onClick={() => setTxType('income')}
                      className={`h-9 rounded-control text-[13px] font-medium border transition-colors ${
                        txType === 'income'
                          ? 'bg-module-life text-white border-module-life'
                          : 'bg-subtle text-muted border-line'
                      }`}
                    >
                      收入
                    </button>
                  </div>
                </div>
                <div>
                  <label htmlFor="qr-tx-amount" className={labelCls}>
                    金额（元）
                  </label>
                  <input
                    id="qr-tx-amount"
                    type="number"
                    step="0.01"
                    min="0"
                    autoFocus
                    value={txAmount}
                    onChange={(e) => setTxAmount(e.target.value)}
                    placeholder="0.00"
                    className={`${inputCls} tabular-num`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label htmlFor="qr-tx-cat" className={labelCls}>
                    分类
                  </label>
                  <select
                    id="qr-tx-cat"
                    value={txCategory}
                    onChange={(e) =>
                      setTxCategory(e.target.value as ExpenseCategory | IncomeCategory)
                    }
                    className={inputCls}
                  >
                    {(txType === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES).map(
                      (c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ),
                    )}
                  </select>
                </div>
                <div>
                  <label htmlFor="qr-tx-acc" className={labelCls}>
                    账户
                  </label>
                  <select
                    id="qr-tx-acc"
                    value={txAccount}
                    onChange={(e) => setTxAccount(e.target.value)}
                    className={inputCls}
                  >
                    <option value="微信零钱">微信零钱</option>
                    <option value="支付宝">支付宝</option>
                    <option value="招商银行">招商银行</option>
                    <option value="工商银行">工商银行</option>
                    <option value="天天基金">天天基金</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="qr-tx-date" className={labelCls}>
                    日期
                  </label>
                  <input
                    id="qr-tx-date"
                    type="date"
                    value={txDate}
                    onChange={(e) => setTxDate(e.target.value)}
                    className={`${inputCls} tabular-num`}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="qr-tx-note" className={labelCls}>
                  备注说明
                </label>
                <input
                  id="qr-tx-note"
                  type="text"
                  value={txNote}
                  onChange={(e) => setTxNote(e.target.value)}
                  placeholder="例如：工作日午餐轻食"
                  className={inputCls}
                />
              </div>
            </>
          )}

          {activeTab === 'study' && (
            <>
              <div>
                <label htmlFor="qr-study-topic" className={labelCls}>
                  学习主题 / 章节
                </label>
                <input
                  id="qr-study-topic"
                  type="text"
                  autoFocus
                  value={studyTopic}
                  onChange={(e) => setStudyTopic(e.target.value)}
                  placeholder="例如：DDIA 第6章 分区策略精读"
                  className={inputCls}
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label htmlFor="qr-study-hours" className={labelCls}>
                    学习时长（小时）
                  </label>
                  <input
                    id="qr-study-hours"
                    type="number"
                    min="0.5"
                    step="0.5"
                    max="16"
                    value={studyHours}
                    onChange={(e) => setStudyHours(e.target.value)}
                    className={`${inputCls} tabular-num`}
                  />
                </div>
                <div>
                  <label htmlFor="qr-study-course" className={labelCls}>
                    关联书单/课程
                  </label>
                  <select
                    id="qr-study-course"
                    value={studyCourseId}
                    onChange={(e) => setStudyCourseId(e.target.value)}
                    className={inputCls}
                  >
                    <option value="">自由学习</option>
                    {studyItems.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="qr-study-date" className={labelCls}>
                    日期
                  </label>
                  <input
                    id="qr-study-date"
                    type="date"
                    value={studyDate}
                    onChange={(e) => setStudyDate(e.target.value)}
                    className={`${inputCls} tabular-num`}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="qr-study-note" className={labelCls}>
                  核心收获（可选）
                </label>
                <input
                  id="qr-study-note"
                  type="text"
                  value={studyNote}
                  onChange={(e) => setStudyNote(e.target.value)}
                  placeholder="简短记录本次关键结论或感悟"
                  className={inputCls}
                />
              </div>
            </>
          )}

          {activeTab === 'journal' && (
            <>
              <div>
                <label htmlFor="qr-journal-title" className={labelCls}>
                  随笔标题
                </label>
                <input
                  id="qr-journal-title"
                  type="text"
                  autoFocus
                  value={journalTitle}
                  onChange={(e) => setJournalTitle(e.target.value)}
                  placeholder="例如：晚间复盘与阅读时光"
                  className={inputCls}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="qr-journal-mood" className={labelCls}>
                    今日心情
                  </label>
                  <select
                    id="qr-journal-mood"
                    value={journalMood}
                    onChange={(e) =>
                      setJournalMood(e.target.value as DailyHealthRecord['mood'])
                    }
                    className={inputCls}
                  >
                    {MOOD_OPTIONS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="qr-journal-weather" className={labelCls}>
                    天气
                  </label>
                  <input
                    id="qr-journal-weather"
                    type="text"
                    value={journalWeather}
                    onChange={(e) => setJournalWeather(e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="qr-journal-sleep" className={labelCls}>
                    同步睡眠时长（小时，可选）
                  </label>
                  <input
                    id="qr-journal-sleep"
                    type="number"
                    step="0.5"
                    min="0"
                    max="24"
                    value={journalSleep}
                    onChange={(e) => setJournalSleep(e.target.value)}
                    placeholder="7.5"
                    className={`${inputCls} tabular-num`}
                  />
                </div>
                <div>
                  <label htmlFor="qr-journal-steps" className={labelCls}>
                    同步今日步数（可选）
                  </label>
                  <input
                    id="qr-journal-steps"
                    type="number"
                    min="0"
                    value={journalSteps}
                    onChange={(e) => setJournalSteps(e.target.value)}
                    placeholder="8420"
                    className={`${inputCls} tabular-num`}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="qr-journal-body" className={labelCls}>
                  正文内容
                </label>
                <textarea
                  id="qr-journal-body"
                  rows={3}
                  value={journalSummary}
                  onChange={(e) => setJournalSummary(e.target.value)}
                  placeholder="记录今天的想法、运动体会或生活片段…"
                  className="w-full bg-subtle border border-line focus:border-brand focus:outline-none rounded-control p-3 text-[13px] text-ink resize-none transition-colors"
                />
              </div>
            </>
          )}

          {errorMsg && (
            <p className="text-[12px] text-status-danger bg-status-danger-bg px-3 py-2 rounded-control">
              {errorMsg}
            </p>
          )}

          <div className="pt-2 border-t border-line flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={closeQuickRecord}
              className="h-9 px-4 rounded-control bg-surface border border-line text-[13px] font-medium text-ink hover:bg-subtle transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              className="h-9 px-5 rounded-control bg-brand hover:opacity-95 text-white text-[13px] font-medium transition-opacity"
            >
              保存记录
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
