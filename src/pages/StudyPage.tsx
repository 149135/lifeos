import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Clock,
  Edit3,
  GraduationCap,
  Layers,
  Plus,
  Search,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { ModalDialog } from '../components/common/ModalDialog';
import { useStudyStore, useUIStore } from '../store';
import type { StudyItem, StudyLog, StudyNote } from '../types/lifeos';
import { getShanghaiDateISO, getShanghaiOffsetDateISO } from '../utils/dateTime';

const HEATMAP_MONTHS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];

const PURPLE_INTENSITY_CLASSES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'bg-heatmap-empty',
  1: 'bg-study-h1',
  2: 'bg-study-h2',
  3: 'bg-study-h3',
  4: 'bg-study-h4',
};

export const StudyPage: React.FC = () => {
  const logs = useStudyStore((s) => s.logs);
  const items = useStudyStore((s) => s.items);
  const plans = useStudyStore((s) => s.plans);
  const notes = useStudyStore((s) => s.notes);

  const addStudyLog = useStudyStore((s) => s.addStudyLog);
  const updateStudyLog = useStudyStore((s) => s.updateStudyLog);
  const deleteStudyLog = useStudyStore((s) => s.deleteStudyLog);
  const addStudyItem = useStudyStore((s) => s.addStudyItem);
  const updateStudyItem = useStudyStore((s) => s.updateStudyItem);
  const updateStudyItemProgress = useStudyStore((s) => s.updateStudyItemProgress);
  const deleteStudyItem = useStudyStore((s) => s.deleteStudyItem);
  const addStudyPlan = useStudyStore((s) => s.addStudyPlan);
  const toggleStudyPlan = useStudyStore((s) => s.toggleStudyPlan);
  const deleteStudyPlan = useStudyStore((s) => s.deleteStudyPlan);
  const addStudyNote = useStudyStore((s) => s.addStudyNote);
  const updateStudyNote = useStudyStore((s) => s.updateStudyNote);
  const deleteStudyNote = useStudyStore((s) => s.deleteStudyNote);
  const touchSyncedAt = useUIStore((s) => s.touchSyncedAt);

  const todayISO = useMemo(() => getShanghaiDateISO(), []);
  const currentMonthPrefix = todayISO.slice(0, 7);

  // Filters
  const [itemFilter, setItemFilter] = useState<'all' | 'course' | 'book' | 'completed'>('all');
  const [itemQuery, setItemQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [noteQuery, setNoteQuery] = useState('');

  // Quick add study plan inline
  const [newPlanTitle, setNewPlanTitle] = useState('');
  const [newPlanMin, setNewPlanMin] = useState('45');
  const [showPlanForm, setShowPlanForm] = useState(false);

  // Modal: Study Log
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [editingLog, setEditingLog] = useState<StudyLog | null>(null);
  const [logTopic, setLogTopic] = useState('');
  const [logHours, setLogHours] = useState('1.5');
  const [logDate, setLogDate] = useState(todayISO);
  const [logCourseId, setLogCourseId] = useState('');
  const [logTags, setLogTags] = useState('');
  const [logNote, setLogNote] = useState('');

  // Modal: Course / Book Item
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<StudyItem | null>(null);
  const [itemTitle, setItemTitle] = useState('');
  const [itemDesc, setItemDesc] = useState('');
  const [itemType, setItemType] = useState<'book' | 'course'>('book');
  const [itemProgress, setItemProgress] = useState('20');
  const [itemUnits, setItemUnits] = useState('12');

  // Modal: Study Note
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<StudyNote | null>(null);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteTagsInput, setNoteTagsInput] = useState('');
  const [noteDate, setNoteDate] = useState(todayISO);

  // KPI & Annual Heatmap computations (100% live-generated from studyLogs — zero synthetic fake cells)
  const {
    totalStudyHours,
    annualTargetPercent,
    monthlyStudyHours,
    completedCoursesCount,
    activeCoursesCount,
    completedBooksCount,
    heatmapWeeks,
    annualActiveDays,
    longestStudyStreak,
    tagCounts,
  } = useMemo(() => {
    const logsTotal = Number(logs.reduce((sum, l) => sum + l.hours, 0).toFixed(1));
    const targetPct = Math.min(100, Math.round((logsTotal / 500) * 100));

    const monthH = Number(
      logs
        .filter((l) => l.date.startsWith(currentMonthPrefix))
        .reduce((sum, l) => sum + l.hours, 0)
        .toFixed(1),
    );

    const courses = items.filter((i) => i.type === 'course');
    const books = items.filter((i) => i.type === 'book');
    const doneCourses = courses.filter((c) => c.progress >= 100).length;
    const activeCourses = courses.filter((c) => c.progress < 100).length;
    const doneBooks = books.filter((b) => b.progress >= 100).length;

    // Aggregate actual study hours per YYYY-MM-DD strictly from logs
    const logHoursByDate = new Map<string, number>();
    logs.forEach((l) => {
      if (l.date <= todayISO) {
        logHoursByDate.set(l.date, (logHoursByDate.get(l.date) || 0) + l.hours);
      }
    });

    // Build full 52-week x 7-day (364-day) annual heatmap strictly from logHoursByDate
    const totalWeeks = 52;
    const rowsPerWeek = 7;
    const totalCells = totalWeeks * rowsPerWeek;
    let activeDays = 0;
    let longestStreak = 0;
    let currentStreak = 0;

    const weeks: Array<Array<{ date: string; hours: number; intensity: 0 | 1 | 2 | 3 | 4 }>> = [];
    for (let w = 0; w < totalWeeks; w += 1) {
      const col: Array<{ date: string; hours: number; intensity: 0 | 1 | 2 | 3 | 4 }> = [];
      for (let r = 0; r < rowsPerWeek; r += 1) {
        const idx = w * rowsPerWeek + r;
        const daysAgo = totalCells - 1 - idx;
        const iso = getShanghaiOffsetDateISO(daysAgo);
        const hours = Number((logHoursByDate.get(iso) || 0).toFixed(1));
        if (hours > 0) {
          activeDays += 1;
          currentStreak += 1;
          if (currentStreak > longestStreak) longestStreak = currentStreak;
        } else {
          currentStreak = 0;
        }

        let intensity: 0 | 1 | 2 | 3 | 4 = 0;
        if (hours >= 3.0) intensity = 4;
        else if (hours >= 2.0) intensity = 3;
        else if (hours >= 1.0) intensity = 2;
        else if (hours > 0) intensity = 1;

        col.push({ date: iso, hours, intensity });
      }
      weeks.push(col);
    }

    // Aggregate knowledge tag cloud from notes & logs
    const tMap = new Map<string, number>();
    notes.forEach((n) => {
      n.tags.forEach((t) => tMap.set(t, (tMap.get(t) || 0) + 1));
    });
    logs.forEach((l) => {
      (l.tags || []).forEach((t) => tMap.set(t, (tMap.get(t) || 0) + 1));
    });
    const sortedTags = Array.from(tMap.entries()).sort((a, b) => b[1] - a[1]);

    return {
      totalStudyHours: logsTotal,
      annualTargetPercent: targetPct,
      monthlyStudyHours: monthH,
      completedCoursesCount: doneCourses,
      activeCoursesCount: activeCourses,
      completedBooksCount: doneBooks,
      heatmapWeeks: weeks,
      annualActiveDays: activeDays,
      longestStudyStreak: longestStreak,
      tagCounts: sortedTags,
    };
  }, [logs, items, notes, currentMonthPrefix, todayISO]);

  const filteredItems = useMemo(() => {
    const q = itemQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (itemFilter === 'course' && item.type !== 'course') return false;
      if (itemFilter === 'book' && item.type !== 'book') return false;
      if (itemFilter === 'completed' && item.progress < 100) return false;
      if (q) {
        return (
          item.title.toLowerCase().includes(q) ||
          (item.description || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [items, itemFilter, itemQuery]);

  const filteredNotes = useMemo(() => {
    const q = noteQuery.trim().toLowerCase();
    return notes.filter((n) => {
      if (selectedTag && !n.tags.includes(selectedTag)) return false;
      if (q) {
        return (
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q) ||
          n.tags.some((t) => t.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [notes, selectedTag, noteQuery]);

  const completedPlansCount = plans.filter((p) => p.completed).length;

  // Handlers: Study Log
  const openNewLogModal = (defaultCourseId = '') => {
    setEditingLog(null);
    setLogTopic('');
    setLogHours('1.5');
    setLogDate(todayISO);
    setLogCourseId(defaultCourseId);
    setLogTags('分布式系统');
    setLogNote('');
    setLogModalOpen(true);
  };

  const openEditLogModal = (log: StudyLog) => {
    setEditingLog(log);
    setLogTopic(log.topic);
    setLogHours(String(log.hours));
    setLogDate(log.date);
    setLogCourseId(log.courseId || '');
    setLogTags((log.tags || []).join(', '));
    setLogNote(log.note || '');
    setLogModalOpen(true);
  };

  const handleSaveLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!logTopic.trim()) return;
    const parsedTags = logTags
      .split(/[,，、\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (editingLog) {
      updateStudyLog(editingLog.id, {
        topic: logTopic.trim(),
        hours: Math.max(0.1, Number(logHours) || 1),
        date: logDate,
        courseId: logCourseId || undefined,
        tags: parsedTags,
        note: logNote.trim() || undefined,
      });
    } else {
      addStudyLog({
        topic: logTopic,
        hours: Math.max(0.1, Number(logHours) || 1),
        date: logDate,
        courseId: logCourseId || undefined,
        tags: parsedTags,
        note: logNote,
      });
    }
    touchSyncedAt();
    setLogModalOpen(false);
  };

  // Handlers: Course / Book
  const openNewItemModal = () => {
    setEditingItem(null);
    setItemTitle('');
    setItemDesc('');
    setItemType('book');
    setItemProgress('10');
    setItemUnits('12');
    setItemModalOpen(true);
  };

  const openEditItemModal = (item: StudyItem) => {
    setEditingItem(item);
    setItemTitle(item.title);
    setItemDesc(item.description || '');
    setItemType(item.type);
    setItemProgress(String(item.progress));
    setItemUnits(String(item.totalUnits));
    setItemModalOpen(true);
  };

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemTitle.trim()) return;
    const progressNum = Math.max(0, Math.min(100, Number(itemProgress) || 0));
    const unitsNum = Math.max(1, Number(itemUnits) || 12);
    if (editingItem) {
      updateStudyItem(editingItem.id, {
        title: itemTitle.trim(),
        description: itemDesc.trim(),
        type: itemType,
        progress: progressNum,
        totalUnits: unitsNum,
      });
    } else {
      addStudyItem({
        title: itemTitle,
        description: itemDesc,
        type: itemType,
        progress: progressNum,
        totalUnits: unitsNum,
      });
    }
    touchSyncedAt();
    setItemModalOpen(false);
  };

  // Handlers: Study Note
  const openNewNoteModal = () => {
    setEditingNote(null);
    setNoteTitle('');
    setNoteContent('');
    setNoteTagsInput(selectedTag || '系统架构');
    setNoteDate(todayISO);
    setNoteModalOpen(true);
  };

  const openEditNoteModal = (note: StudyNote) => {
    setEditingNote(note);
    setNoteTitle(note.title);
    setNoteContent(note.content);
    setNoteTagsInput(note.tags.join(', '));
    setNoteDate(note.date);
    setNoteModalOpen(true);
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) return;
    const parsedTags = noteTagsInput
      .split(/[,，、]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (editingNote) {
      updateStudyNote(editingNote.id, {
        title: noteTitle.trim(),
        content: noteContent.trim(),
        tags: parsedTags.length > 0 ? parsedTags : ['学习笔记'],
        date: noteDate,
      });
    } else {
      addStudyNote({
        title: noteTitle,
        content: noteContent,
        tags: parsedTags.length > 0 ? parsedTags : ['学习笔记'],
        date: noteDate,
      });
    }
    touchSyncedAt();
    setNoteModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-module-study shrink-0" />
            <h1 className="text-[22px] leading-7 font-bold text-ink">学习详情</h1>
          </div>
          <p className="text-[13px] text-muted mt-1">
            学习时长追踪、全年学习热力图、课程书单进度与知识笔记沉淀
          </p>
        </div>

        <button
          type="button"
          onClick={() => openNewLogModal()}
          className="h-9 px-4 rounded-control bg-brand hover:opacity-95 text-white text-[13px] font-medium inline-flex items-center gap-1.5 transition-opacity whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[2]" />
          <span>记录学习</span>
        </button>
      </div>

      {/* Top 4 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface border border-line rounded-card p-5 shadow-card flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-muted">累计学习时长</span>
            <Clock className="w-5 h-5 text-module-study stroke-[1.75]" />
          </div>
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-[28px] leading-9 font-bold text-ink tabular-num">
                {totalStudyHours}
              </span>
              <span className="text-[13px] text-muted">小时</span>
            </div>
            <p className="text-[12px] text-muted mt-1 tabular-num">
              年度目标 500h · 已达成 {annualTargetPercent}%
            </p>
          </div>
        </div>

        <div className="bg-surface border border-line rounded-card p-5 shadow-card flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-muted">本月学习时长</span>
            <TrendingUp className="w-5 h-5 text-module-study stroke-[1.75]" />
          </div>
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-[28px] leading-9 font-bold text-ink tabular-num">
                {monthlyStudyHours}
              </span>
              <span className="text-[13px] text-muted">小时</span>
            </div>
            <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-status-success/12 text-status-success text-[11px] font-medium tabular-num">
              与总览实时联动
            </span>
          </div>
        </div>

        <div className="bg-surface border border-line rounded-card p-5 shadow-card flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-muted">完成课程数</span>
            <GraduationCap className="w-5 h-5 text-module-study stroke-[1.75]" />
          </div>
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-[28px] leading-9 font-bold text-ink tabular-num">
                {completedCoursesCount}
              </span>
              <span className="text-[13px] text-muted">门</span>
            </div>
            <p className="text-[12px] text-muted mt-1 tabular-num">
              当前在学 {activeCoursesCount} 门
            </p>
          </div>
        </div>

        <div className="bg-surface border border-line rounded-card p-5 shadow-card flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-muted">读完书籍数</span>
            <BookOpen className="w-5 h-5 text-module-study stroke-[1.75]" />
          </div>
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-[28px] leading-9 font-bold text-ink tabular-num">
                {completedBooksCount}
              </span>
              <span className="text-[13px] text-muted">本</span>
            </div>
            <p className="text-[12px] text-muted mt-1 tabular-num">年度阅读目标 24 本</p>
          </div>
        </div>
      </section>

      {/* Annual Study Calendar Heatmap */}
      <section className="bg-surface border border-line rounded-card p-5 shadow-card flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[16px] font-semibold text-ink">全年学习日历热力图</h2>
            <p className="text-[12px] text-muted mt-0.5 tabular-num">
              近 52 周累计学习 {annualActiveDays} 天 · 最长连续 {longestStudyStreak} 天
            </p>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-muted">
            <span>少</span>
            {([0, 1, 2, 3, 4] as const).map((lvl) => (
              <span
                key={lvl}
                className={`w-3 h-3 rounded-[3px] ${PURPLE_INTENSITY_CLASSES[lvl]}`}
              />
            ))}
            <span>多</span>
            <span className="ml-2 px-2.5 py-1 rounded-control bg-canvas border border-line text-ink font-medium tabular-num">
              2026 年
            </span>
          </div>
        </div>

        <div className="overflow-x-auto pb-1">
          <div className="min-w-[740px]">
            <div className="grid grid-cols-12 text-[11px] text-muted mb-2 pl-7">
              {HEATMAP_MONTHS.map((m) => (
                <span key={m}>{m}</span>
              ))}
            </div>
            <div className="flex gap-2 items-center">
              <div className="flex flex-col justify-between h-[102px] text-[10px] text-muted shrink-0 w-5">
                <span>一</span>
                <span>三</span>
                <span>五</span>
                <span>日</span>
              </div>
              <div className="flex-1 grid grid-flow-col auto-cols-fr gap-[3px]">
                {heatmapWeeks.map((week, wIdx) => (
                  <div key={wIdx} className="flex flex-col gap-[3px]">
                    {week.map((cell) => (
                      <div
                        key={cell.date}
                        title={`${cell.date}：学习 ${cell.hours} 小时`}
                        className={`w-[12px] h-[12px] rounded-[2px] ${PURPLE_INTENSITY_CLASSES[cell.intensity]} transition-opacity hover:opacity-80`}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-Column Area: Courses & Books (Left 8) + Today's Plan & Notes (Right 4) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left 8 cols */}
        <div className="lg:col-span-8 flex flex-col gap-5">
          {/* Courses & Books Grid */}
          <section className="bg-surface border border-line rounded-card p-5 shadow-card flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[16px] font-semibold text-ink">课程与书单</h2>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-control bg-subtle p-0.5 text-[12px]">
                  {(
                    [
                      { key: 'all', label: '全部' },
                      { key: 'course', label: '课程' },
                      { key: 'book', label: '书籍' },
                      { key: 'completed', label: '已完成' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setItemFilter(tab.key)}
                      className={`px-2.5 py-1 rounded-[6px] transition-colors ${
                        itemFilter === tab.key
                          ? 'bg-surface text-ink font-medium shadow-sm'
                          : 'text-muted hover:text-ink'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={itemQuery}
                    onChange={(e) => setItemQuery(e.target.value)}
                    placeholder="筛选课程/书名..."
                    className="h-8 pl-8 pr-2.5 w-36 rounded-control bg-canvas border border-line text-[12px] text-ink placeholder:text-muted focus:outline-none focus:border-brand"
                  />
                </div>

                <button
                  type="button"
                  onClick={openNewItemModal}
                  className="h-8 px-3 rounded-control bg-surface border border-line hover:bg-subtle text-[12px] font-medium text-ink inline-flex items-center gap-1 whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>添加</span>
                </button>
              </div>
            </div>

            {filteredItems.length === 0 ? (
              <div className="py-10 text-center text-[13px] text-muted bg-canvas border border-line rounded-control">
                当前筛选下暂无课程或书籍，点击右上角「+ 添加」建立学习清单。
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredItems.map((item) => (
                  <article
                    key={item.id}
                    className="bg-canvas border border-line rounded-card p-4 flex flex-col justify-between gap-3.5 hover:border-module-study/50 transition-colors"
                  >
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="w-9 h-9 rounded-control bg-module-study/12 text-module-study flex items-center justify-center shrink-0">
                          {item.type === 'book' ? (
                            <BookOpen className="w-4 h-4 stroke-[1.75]" />
                          ) : (
                            <Layers className="w-4 h-4 stroke-[1.75]" />
                          )}
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="px-2 py-0.5 rounded-full bg-module-study/12 text-module-study text-[11px] font-medium">
                            {item.type === 'book' ? '书籍' : '课程'}
                          </span>
                          <button
                            type="button"
                            onClick={() => openEditItemModal(item)}
                            aria-label={`编辑 ${item.title}`}
                            className="p-1 rounded text-muted hover:text-ink hover:bg-surface"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              deleteStudyItem(item.id);
                              touchSyncedAt();
                            }}
                            aria-label={`删除 ${item.title}`}
                            className="p-1 rounded text-muted hover:text-status-danger hover:bg-surface"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <h3 className="text-[14px] font-semibold text-ink leading-snug line-clamp-1">
                        {item.title}
                      </h3>
                      <p className="text-[12px] text-muted line-clamp-1">
                        {item.description || '深度学习专题追踪'}
                      </p>
                    </div>

                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="text-muted">
                          {item.type === 'book' ? '阅读进度' : '学习进度'}
                        </span>
                        <span className="font-semibold text-ink tabular-num">{item.progress}%</span>
                      </div>
                      <div className="w-full h-2 bg-track rounded-full overflow-hidden">
                        <div
                          className="h-full bg-module-study rounded-full transition-all"
                          style={{ width: `${item.progress}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-muted pt-1">
                        <span className="truncate">最后学习：{item.lastStudiedAt}</span>
                        <div className="inline-flex items-center gap-2 shrink-0">
                          {item.progress < 100 && (
                            <button
                              type="button"
                              onClick={() => {
                                updateStudyItemProgress(item.id, item.progress + 10);
                                touchSyncedAt();
                              }}
                              className="text-module-study font-medium hover:underline"
                            >
                              +10%
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openNewLogModal(item.id)}
                            className="text-brand-deep font-medium hover:underline"
                          >
                            继续学习
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Study Logs List (Full CRUD synced with Overview Bar Chart) */}
          <section className="bg-surface border border-line rounded-card p-5 shadow-card flex flex-col gap-3.5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-[15px] font-semibold text-ink">学习打卡流水</h2>
                <p className="text-[12px] text-muted mt-0.5">
                  共 {logs.length} 条记录，实时汇总至总览近 7 天学习柱状图
                </p>
              </div>
              <button
                type="button"
                onClick={() => openNewLogModal()}
                className="text-[12px] font-medium text-brand-deep hover:underline"
              >
                + 新增打卡
              </button>
            </div>

            <div className="divide-y divide-line">
              {logs.slice(0, 6).map((log) => (
                <div
                  key={log.id}
                  className="py-2.5 flex items-center justify-between gap-3 text-[13px]"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-ink truncate">{log.topic}</div>
                    <div className="text-[11px] text-muted mt-0.5 flex items-center gap-2 tabular-num">
                      <span>{log.date}</span>
                      {log.note && <span className="truncate max-w-[260px]">· {log.note}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="px-2 py-0.5 rounded-full bg-module-study/12 text-module-study text-[12px] font-semibold tabular-num">
                      {log.hours}h
                    </span>
                    <button
                      type="button"
                      onClick={() => openEditLogModal(log)}
                      aria-label={`编辑学习打卡 ${log.topic}`}
                      className="p-1 rounded text-muted hover:text-ink hover:bg-subtle"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteStudyLog(log.id);
                        touchSyncedAt();
                      }}
                      aria-label={`删除学习打卡 ${log.topic}`}
                      className="p-1 rounded text-muted hover:text-status-danger hover:bg-subtle"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right 4 cols: Today Study Plan + Study Notes */}
        <div className="lg:col-span-4 flex flex-col gap-5">
          {/* Today's Study Plan */}
          <section className="bg-surface border border-line rounded-card p-5 shadow-card flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="text-[15px] font-semibold text-ink">今日学习计划</h2>
                <span className="px-2 py-0.5 rounded-full bg-status-success/12 text-status-success text-[11px] font-medium tabular-num">
                  已完成 {completedPlansCount}/{plans.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowPlanForm((v) => !v)}
                className="text-[12px] text-brand-deep hover:underline"
              >
                {showPlanForm ? '收起' : '+ 添加'}
              </button>
            </div>

            {showPlanForm && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newPlanTitle.trim()) return;
                  addStudyPlan(newPlanTitle, Number(newPlanMin) || 30);
                  setNewPlanTitle('');
                  setShowPlanForm(false);
                  touchSyncedAt();
                }}
                className="flex flex-col gap-2 p-3 rounded-control bg-canvas border border-line"
              >
                <input
                  type="text"
                  required
                  value={newPlanTitle}
                  onChange={(e) => setNewPlanTitle(e.target.value)}
                  placeholder="计划主题，如：精读第 6 章"
                  className="h-8 px-2.5 rounded bg-surface border border-line text-[12px] text-ink focus:outline-none focus:border-brand"
                />
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[12px] text-muted">
                    <span>预计</span>
                    <input
                      type="number"
                      min="5"
                      step="5"
                      value={newPlanMin}
                      onChange={(e) => setNewPlanMin(e.target.value)}
                      className="w-16 h-7 px-2 rounded bg-surface border border-line text-ink tabular-num"
                    />
                    <span>分钟</span>
                  </div>
                  <button
                    type="submit"
                    className="h-7 px-3 rounded bg-brand text-white text-[12px] font-medium"
                  >
                    确定
                  </button>
                </div>
              </form>
            )}

            <div className="flex flex-col gap-3">
              {plans.map((plan) => (
                <div
                  key={plan.id}
                  className="flex items-start justify-between gap-2.5 group"
                >
                  <button
                    type="button"
                    onClick={() => {
                      toggleStudyPlan(plan.id);
                      touchSyncedAt();
                    }}
                    className="flex items-start gap-2.5 text-left min-w-0 flex-1"
                  >
                    <span
                      className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center shrink-0 transition-colors ${
                        plan.completed
                          ? 'bg-brand text-white'
                          : 'border border-line bg-canvas hover:border-brand'
                      }`}
                    >
                      {plan.completed && <Check className="w-3 h-3 stroke-[2.5]" />}
                    </span>
                    <div className="min-w-0">
                      <div
                        className={`text-[13px] leading-snug ${
                          plan.completed ? 'line-through text-muted' : 'text-ink font-medium'
                        }`}
                      >
                        {plan.title}
                      </div>
                      <div className="text-[11px] text-muted mt-0.5 tabular-num">
                        {plan.completed
                          ? `耗时 ${plan.plannedMinutes} 分钟 · 已完成`
                          : `计划耗时 ${plan.plannedMinutes} 分钟`}
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteStudyPlan(plan.id);
                      touchSyncedAt();
                    }}
                    aria-label={`删除计划 ${plan.title}`}
                    className="p-1 rounded text-muted opacity-0 group-hover:opacity-100 hover:text-status-danger transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Study Notes */}
          <section className="bg-surface border border-line rounded-card p-5 shadow-card flex flex-col gap-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[15px] font-semibold text-ink">学习笔记</h2>
              <button
                type="button"
                onClick={openNewNoteModal}
                className="text-[12px] font-medium text-brand-deep hover:underline"
              >
                + 新增笔记
              </button>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={noteQuery}
                  onChange={(e) => setNoteQuery(e.target.value)}
                  placeholder="搜索笔记或标签..."
                  className="h-8 w-full pl-8 pr-2.5 rounded-control bg-canvas border border-line text-[12px] text-ink placeholder:text-muted focus:outline-none focus:border-brand"
                />
              </div>
              {selectedTag && (
                <button
                  type="button"
                  onClick={() => setSelectedTag(null)}
                  className="h-8 px-2.5 rounded-control bg-module-study/15 text-module-study text-[11px] font-medium whitespace-nowrap"
                >
                  #{selectedTag} ×
                </button>
              )}
            </div>

            <div className="flex flex-col gap-2.5">
              {filteredNotes.length === 0 ? (
                <div className="py-6 text-center text-[12px] text-muted bg-canvas border border-line rounded-control">
                  暂无匹配的笔记
                </div>
              ) : (
                filteredNotes.map((note) => (
                  <article
                    key={note.id}
                    className="p-3.5 rounded-control bg-canvas border border-line flex flex-col gap-1.5 hover:border-module-study/45 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-[13px] font-semibold text-ink leading-snug">
                        {note.title}
                      </h3>
                      <span className="text-[11px] text-muted tabular-num shrink-0">
                        {note.date.slice(5)}
                      </span>
                    </div>
                    <p className="text-[12px] text-muted leading-relaxed line-clamp-2">
                      {note.content}
                    </p>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <div className="flex flex-wrap gap-1">
                        {note.tags.map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() =>
                              setSelectedTag((prev) => (prev === tag ? null : tag))
                            }
                            className="px-1.5 py-0.5 rounded bg-surface border border-line text-[10px] text-muted hover:text-module-study"
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                      <div className="inline-flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditNoteModal(note)}
                          aria-label={`编辑笔记 ${note.title}`}
                          className="p-1 rounded text-muted hover:text-ink hover:bg-surface"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteStudyNote(note.id);
                            touchSyncedAt();
                          }}
                          aria-label={`删除笔记 ${note.title}`}
                          className="p-1 rounded text-muted hover:text-status-danger hover:bg-surface"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Bottom: Knowledge Tag Cloud */}
      <section className="bg-surface border border-line rounded-card p-5 shadow-card flex flex-col gap-3.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-[16px] font-semibold text-ink">知识标签云</h2>
            <p className="text-[12px] text-muted mt-0.5">
              共 {tagCounts.length} 个活跃知识标签 · 点击即可筛选关联学习笔记
            </p>
          </div>
          {selectedTag && (
            <button
              type="button"
              onClick={() => setSelectedTag(null)}
              className="text-[12px] text-brand-deep hover:underline"
            >
              清除筛选
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {tagCounts.map(([tag, count]) => {
            const active = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag((prev) => (prev === tag ? null : tag))}
                className={`px-3 py-1.5 rounded-full text-[12px] border transition-colors inline-flex items-center gap-1.5 ${
                  active
                    ? 'bg-module-study text-white border-module-study font-medium'
                    : 'bg-canvas border-line text-ink hover:border-module-study/60'
                }`}
              >
                <span>{tag}</span>
                <span
                  className={`text-[11px] tabular-num ${
                    active ? 'text-white/85' : 'text-muted'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Modal: Add / Edit Study Log */}
      <ModalDialog
        open={logModalOpen}
        title={editingLog ? '编辑学习打卡' : '记录学习时长'}
        subtitle="提交后同步更新学习热力图、课程进度与总览近 7 天学习统计"
        onClose={() => setLogModalOpen(false)}
      >
        <form onSubmit={handleSaveLog} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
            学习主题
            <input
              type="text"
              required
              autoFocus
              value={logTopic}
              onChange={(e) => setLogTopic(e.target.value)}
              placeholder="例如：DDIA 第 7 章：事务隔离级别"
              className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              学习时长（小时）
              <input
                type="number"
                step="0.5"
                min="0.5"
                max="16"
                required
                value={logHours}
                onChange={(e) => setLogHours(e.target.value)}
                className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink tabular-num focus:outline-none focus:border-brand"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              日期
              <input
                type="date"
                required
                value={logDate}
                onChange={(e) => setLogDate(e.target.value)}
                className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink tabular-num focus:outline-none focus:border-brand"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
            关联课程 / 书籍（可选）
            <select
              value={logCourseId}
              onChange={(e) => setLogCourseId(e.target.value)}
              className="h-9 px-2.5 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
            >
              <option value="">不关联具体课程</option>
              {items.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
            知识标签（逗号分隔）
            <input
              type="text"
              value={logTags}
              onChange={(e) => setLogTags(e.target.value)}
              placeholder="例如：分布式系统, 数据库内核"
              className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
            学习心得（可选）
            <textarea
              rows={3}
              value={logNote}
              onChange={(e) => setLogNote(e.target.value)}
              placeholder="记录关键概念与收获..."
              className="p-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand resize-none"
            />
          </label>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setLogModalOpen(false)}
              className="h-9 px-4 rounded-control border border-line text-[13px] text-muted hover:text-ink hover:bg-subtle"
            >
              取消
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-control bg-brand text-white text-[13px] font-medium hover:opacity-95"
            >
              {editingLog ? '保存修改' : '提交打卡'}
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Modal: Add / Edit Course / Book */}
      <ModalDialog
        open={itemModalOpen}
        title={editingItem ? '编辑课程 / 书单' : '新增课程 / 书单'}
        subtitle="实时同步至总览学习模块「正在进行」进度列表"
        onClose={() => setItemModalOpen(false)}
      >
        <form onSubmit={handleSaveItem} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
            名称
            <input
              type="text"
              required
              autoFocus
              value={itemTitle}
              onChange={(e) => setItemTitle(e.target.value)}
              placeholder="例如：《架构整洁之道》"
              className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
            简介说明
            <input
              type="text"
              value={itemDesc}
              onChange={(e) => setItemDesc(e.target.value)}
              placeholder="例如：软件边界与高内聚架构原则"
              className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
            />
          </label>
          <div className="grid grid-cols-3 gap-3">
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              类型
              <select
                value={itemType}
                onChange={(e) => setItemType(e.target.value as 'book' | 'course')}
                className="h-9 px-2.5 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
              >
                <option value="book">书籍</option>
                <option value="course">课程</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              当前进度 (%)
              <input
                type="number"
                min="0"
                max="100"
                value={itemProgress}
                onChange={(e) => setItemProgress(e.target.value)}
                className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink tabular-num focus:outline-none focus:border-brand"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              总章节数
              <input
                type="number"
                min="1"
                value={itemUnits}
                onChange={(e) => setItemUnits(e.target.value)}
                className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink tabular-num focus:outline-none focus:border-brand"
              />
            </label>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setItemModalOpen(false)}
              className="h-9 px-4 rounded-control border border-line text-[13px] text-muted hover:text-ink hover:bg-subtle"
            >
              取消
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-control bg-brand text-white text-[13px] font-medium hover:opacity-95"
            >
              {editingItem ? '保存修改' : '添加书单'}
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Modal: Add / Edit Study Note */}
      <ModalDialog
        open={noteModalOpen}
        title={editingNote ? '编辑学习笔记' : '新增学习笔记'}
        subtitle="标签会自动汇总至底部知识标签云"
        onClose={() => setNoteModalOpen(false)}
      >
        <form onSubmit={handleSaveNote} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
            笔记标题
            <input
              type="text"
              required
              autoFocus
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="例如：Redis 持久化 RDB 与 AOF 权衡"
              className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              标签（逗号分隔）
              <input
                type="text"
                value={noteTagsInput}
                onChange={(e) => setNoteTagsInput(e.target.value)}
                placeholder="分布式系统, 数据库内核"
                className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              日期
              <input
                type="date"
                value={noteDate}
                onChange={(e) => setNoteDate(e.target.value)}
                className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink tabular-num focus:outline-none focus:border-brand"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
            笔记正文
            <textarea
              rows={4}
              required
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="提炼核心原理、对比要点或实战总结..."
              className="p-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand resize-none"
            />
          </label>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setNoteModalOpen(false)}
              className="h-9 px-4 rounded-control border border-line text-[13px] text-muted hover:text-ink hover:bg-subtle"
            >
              取消
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-control bg-brand text-white text-[13px] font-medium hover:opacity-95"
            >
              {editingNote ? '保存笔记' : '发布笔记'}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
};
