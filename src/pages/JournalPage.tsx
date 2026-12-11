import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Edit3,
  Image as ImageIcon,
  NotebookPen,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { ModalDialog } from '../components/common/ModalDialog';
import { useHabitStore, useUIStore } from '../store';
import { MOOD_EMOJI_MAP } from '../store/useHabitStore';
import type { DailyHealthRecord, JournalEntry } from '../types/lifeos';
import { getShanghaiDateISO, getWeekdayShortFromISO } from '../utils/dateTime';

const MOOD_OPTIONS: Array<{ value: DailyHealthRecord['mood']; emoji: string }> = [
  { value: '开心', emoji: '😄' },
  { value: '良好', emoji: '😊' },
  { value: '平静', emoji: '🙂' },
  { value: '一般', emoji: '😐' },
  { value: '疲惫', emoji: '😴' },
];

function formatChineseDate(iso: string): string {
  const parts = iso.split('-').map(Number);
  if (parts.length !== 3) return iso;
  return `${parts[0]}年${parts[1]}月${parts[2]}日 ${getWeekdayShortFromISO(iso)}`;
}

export const JournalPage: React.FC = () => {
  const journals = useHabitStore((s) => s.journals);
  const todayHealth = useHabitStore((s) => s.todayHealth);
  const addJournal = useHabitStore((s) => s.addJournal);
  const updateJournal = useHabitStore((s) => s.updateJournal);
  const deleteJournal = useHabitStore((s) => s.deleteJournal);
  const touchSyncedAt = useUIStore((s) => s.touchSyncedAt);

  const todayISO = useMemo(() => getShanghaiDateISO(), []);
  const currentMonthPrefix = todayISO.slice(0, 7);

  // Filters
  const [scopeTab, setScopeTab] = useState<'all' | 'thisMonth' | 'withImage'>('all');
  const [moodFilter, setMoodFilter] = useState<string>('all');
  const [query, setQuery] = useState('');

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(todayISO);
  const [mood, setMood] = useState<DailyHealthRecord['mood']>(todayHealth.mood);
  const [weather, setWeather] = useState('晴 15°C');
  const [imageLabel, setImageLabel] = useState('');
  const [summary, setSummary] = useState('');

  const { thisMonthCount, withImageCount, topMood } = useMemo(() => {
    const monthCount = journals.filter((j) => j.date.startsWith(currentMonthPrefix)).length;
    const imgCount = journals.filter((j) => Boolean(j.imageLabel)).length;
    const moodFreq = new Map<string, number>();
    journals.forEach((j) => moodFreq.set(j.mood, (moodFreq.get(j.mood) || 0) + 1));
    const bestMood =
      Array.from(moodFreq.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] || todayHealth.mood;
    return { thisMonthCount: monthCount, withImageCount: imgCount, topMood: bestMood };
  }, [journals, currentMonthPrefix, todayHealth.mood]);

  const filteredJournals = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...journals]
      .filter((entry) => {
        if (scopeTab === 'thisMonth' && !entry.date.startsWith(currentMonthPrefix)) return false;
        if (scopeTab === 'withImage' && !entry.imageLabel) return false;
        if (moodFilter !== 'all' && entry.mood !== moodFilter) return false;
        if (q) {
          return (
            entry.title.toLowerCase().includes(q) ||
            entry.summary.toLowerCase().includes(q) ||
            entry.weather.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [journals, scopeTab, moodFilter, query, currentMonthPrefix]);

  const openNewModal = () => {
    setEditingEntry(null);
    setTitle('');
    setDate(todayISO);
    setMood(todayHealth.mood);
    setWeather('晴 15°C');
    setImageLabel('');
    setSummary('');
    setModalOpen(true);
  };

  const openEditModal = (entry: JournalEntry) => {
    setEditingEntry(entry);
    setTitle(entry.title);
    setDate(entry.date);
    setMood(
      (MOOD_OPTIONS.find((m) => m.value === entry.mood)?.value ||
        '平静') as DailyHealthRecord['mood'],
    );
    setWeather(entry.weather);
    setImageLabel(entry.imageLabel || '');
    setSummary(entry.summary);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) return;
    if (editingEntry) {
      updateJournal(editingEntry.id, {
        title: title.trim(),
        date,
        mood,
        weather: weather.trim() || '晴 15°C',
        imageLabel: imageLabel.trim() || undefined,
        summary: summary.trim(),
      });
    } else {
      addJournal({
        title,
        summary,
        mood,
        weather,
        date,
        imageLabel,
      });
    }
    touchSyncedAt();
    setModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-module-life shrink-0" />
            <h1 className="text-[22px] leading-7 font-bold text-ink">日记随笔</h1>
          </div>
          <p className="text-[13px] text-muted mt-1">
            记录每日心情、天气与生活思考，与生活模块及总览动态实时同步
          </p>
        </div>

        <button
          type="button"
          onClick={openNewModal}
          className="h-9 px-4 rounded-control bg-brand hover:opacity-95 text-white text-[13px] font-medium inline-flex items-center gap-1.5 transition-opacity whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[2]" />
          <span>写日记</span>
        </button>
      </div>

      {/* KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface border border-line rounded-card p-4 shadow-card">
          <div className="flex items-center justify-between text-[12px] text-muted">
            <span>累计随笔</span>
            <NotebookPen className="w-4 h-4 text-module-life" />
          </div>
          <div className="text-[26px] font-bold text-ink mt-1.5 tabular-num">
            {journals.length} <span className="text-[13px] font-normal text-muted">篇</span>
          </div>
        </div>
        <div className="bg-surface border border-line rounded-card p-4 shadow-card">
          <div className="flex items-center justify-between text-[12px] text-muted">
            <span>本月新增</span>
            <Calendar className="w-4 h-4 text-brand" />
          </div>
          <div className="text-[26px] font-bold text-ink mt-1.5 tabular-num">
            {thisMonthCount} <span className="text-[13px] font-normal text-muted">篇</span>
          </div>
        </div>
        <div className="bg-surface border border-line rounded-card p-4 shadow-card">
          <div className="flex items-center justify-between text-[12px] text-muted">
            <span>含图记录</span>
            <ImageIcon className="w-4 h-4 text-module-study" />
          </div>
          <div className="text-[26px] font-bold text-ink mt-1.5 tabular-num">
            {withImageCount} <span className="text-[13px] font-normal text-muted">篇</span>
          </div>
        </div>
        <div className="bg-surface border border-line rounded-card p-4 shadow-card">
          <div className="flex items-center justify-between text-[12px] text-muted">
            <span>高频心情</span>
            <Sparkles className="w-4 h-4 text-module-finance" />
          </div>
          <div className="text-[22px] font-bold text-ink mt-2">
            {MOOD_EMOJI_MAP[topMood as DailyHealthRecord['mood']] || '🙂'} {topMood}
          </div>
        </div>
      </section>

      {/* Filter Bar & Journal Grid */}
      <section className="bg-surface border border-line rounded-card p-5 shadow-card flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-control bg-subtle p-0.5 text-[12px]">
              {(
                [
                  { key: 'all', label: '全部' },
                  { key: 'thisMonth', label: '本月' },
                  { key: 'withImage', label: '带图' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setScopeTab(tab.key)}
                  className={`px-3 py-1 rounded-[6px] transition-colors ${
                    scopeTab === tab.key
                      ? 'bg-surface text-ink font-medium shadow-sm'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <select
              aria-label="按心情筛选"
              value={moodFilter}
              onChange={(e) => setMoodFilter(e.target.value)}
              className="h-8 px-2.5 rounded-control bg-canvas border border-line text-[12px] text-ink focus:outline-none focus:border-brand"
            >
              <option value="all">全部心情</option>
              {MOOD_OPTIONS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.emoji} {m.value}
                </option>
              ))}
            </select>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索标题、正文或天气..."
              className="h-8 w-full pl-8 pr-3 rounded-control bg-canvas border border-line text-[12px] text-ink placeholder:text-muted focus:outline-none focus:border-brand"
            />
          </div>
        </div>

        {filteredJournals.length === 0 ? (
          <div className="py-12 text-center text-[13px] text-muted bg-canvas border border-line rounded-control">
            当前筛选下暂无日记随笔，点击右上角「+ 写日记」开始记录。
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredJournals.map((entry) => {
              const emoji =
                MOOD_EMOJI_MAP[entry.mood as DailyHealthRecord['mood']] || '🙂';
              return (
                <article
                  key={entry.id}
                  className="bg-canvas border border-line rounded-card p-4 flex flex-col justify-between gap-3 hover:border-module-life/50 transition-colors"
                >
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="text-muted tabular-num">
                        {formatChineseDate(entry.date)}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="px-2 py-0.5 rounded-full bg-module-life/12 text-module-life font-medium">
                          {emoji} {entry.mood}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-subtle text-muted">
                          {entry.weather}
                        </span>
                      </div>
                    </div>

                    <h2 className="text-[15px] font-semibold text-ink leading-snug">
                      {entry.title}
                    </h2>
                    <p className="text-[13px] text-muted leading-6 whitespace-pre-line">
                      {entry.summary}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-line">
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
                        onClick={() => openEditModal(entry)}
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

      {/* Modal: Create / Edit Journal */}
      <ModalDialog
        open={modalOpen}
        title={editingEntry ? '编辑日记随笔' : '写一篇日记随笔'}
        subtitle="提交后同步至生活模块与总览最近动态"
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
            标题
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例如：晚间阅读与阶段复盘"
              className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              日期
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="h-9 px-2.5 rounded-control bg-canvas border border-line text-[13px] text-ink tabular-num focus:outline-none focus:border-brand"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              心情
              <select
                value={mood}
                onChange={(e) => setMood(e.target.value as DailyHealthRecord['mood'])}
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
                value={weather}
                onChange={(e) => setWeather(e.target.value)}
                placeholder="晴 15°C"
                className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
            图片附件说明（可选）
            <input
              type="text"
              value={imageLabel}
              onChange={(e) => setImageLabel(e.target.value)}
              placeholder="例如：书房灯光 · 2 张图片"
              className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
            正文内容
            <textarea
              rows={5}
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="写下今天的收获、心情与思考..."
              className="p-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand resize-none"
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
              {editingEntry ? '保存修改' : '发布日记'}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
};
