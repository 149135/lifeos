import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  GripVertical,
  LayoutGrid,
  List,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ModalDialog } from '../components/common/ModalDialog';
import { useTaskStore, useUIStore } from '../store';
import type { TaskPriority, TaskStatus, WorkProject, WorkTask } from '../types/lifeos';
import { getShanghaiDateISO } from '../utils/dateTime';

interface KanbanColumnDef {
  status: TaskStatus;
  label: string;
  dotClass: string;
  barClass: string;
}

const KANBAN_COLUMNS: KanbanColumnDef[] = [
  { status: 'todo', label: '待办', dotClass: 'bg-muted', barClass: 'bg-module-work' },
  { status: 'in_progress', label: '进行中', dotClass: 'bg-brand', barClass: 'bg-brand' },
  { status: 'review', label: '待审核', dotClass: 'bg-module-life', barClass: 'bg-module-life' },
  { status: 'done', label: '已完成', dotClass: 'bg-status-success', barClass: 'bg-status-success' },
];

const PRIORITY_STYLE: Record<TaskPriority, string> = {
  P0: 'bg-status-danger/12 text-status-danger border-status-danger/20',
  P1: 'bg-brand-soft text-brand-deep border-brand/20',
  P2: 'bg-subtle text-muted border-line',
};

export const WorkPage: React.FC = () => {
  const tasks = useTaskStore((s) => s.tasks);
  const projects = useTaskStore((s) => s.projects);
  const workHours = useTaskStore((s) => s.workHours);
  const weeklyReview = useTaskStore((s) => s.weeklyReview);
  const weeklyReviewSavedAt = useTaskStore((s) => s.weeklyReviewSavedAt);

  const addTask = useTaskStore((s) => s.addTask);
  const updateTask = useTaskStore((s) => s.updateTask);
  const moveTaskStatus = useTaskStore((s) => s.moveTaskStatus);
  const toggleTask = useTaskStore((s) => s.toggleTask);
  const deleteTask = useTaskStore((s) => s.deleteTask);
  const addProject = useTaskStore((s) => s.addProject);
  const updateProject = useTaskStore((s) => s.updateProject);
  const deleteProject = useTaskStore((s) => s.deleteProject);
  const updateWorkHour = useTaskStore((s) => s.updateWorkHour);
  const saveWeeklyReview = useTaskStore((s) => s.saveWeeklyReview);
  const touchSyncedAt = useUIStore((s) => s.touchSyncedAt);

  const todayISO = useMemo(() => getShanghaiDateISO(), []);

  // View & Filters
  const [viewMode, setViewMode] = useState<'board' | 'list'>('board');
  const [selectedProjectId, setSelectedProjectId] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | TaskPriority>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Drag-and-Drop State
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);
  const [dragOverStatus, setDragOverStatus] = useState<TaskStatus | null>(null);

  // Weekly Review Local Draft
  const [reviewDraft, setReviewDraft] = useState(weeklyReview);
  const [reviewNotice, setReviewNotice] = useState(false);

  // Modals: Task
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<WorkTask | null>(null);
  const [tTitle, setTTitle] = useState('');
  const [tPriority, setTPriority] = useState<TaskPriority>('P1');
  const [tStatus, setTStatus] = useState<TaskStatus>('todo');
  const [tProjectId, setTProjectId] = useState(projects[0]?.id || 'proj-lifeos');
  const [tDueDate, setTDueDate] = useState(todayISO);
  const [tDueTime, setTDueTime] = useState('18:00');
  const [tSubDone, setTSubDone] = useState('0');
  const [tSubTotal, setTSubTotal] = useState('3');
  const [tDesc, setTDesc] = useState('');

  // Modals: Project
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<WorkProject | null>(null);
  const [pName, setPName] = useState('');
  const [pMilestoneDays, setPMilestoneDays] = useState('14');

  // Modals: Work Hours
  const [hoursModalOpen, setHoursModalOpen] = useState(false);
  const [hoursDraft, setHoursDraft] = useState<string[]>(workHours.map((d) => String(d.hours)));

  // Project map & counts
  const projectMap = useMemo(() => {
    const map = new Map<string, WorkProject>();
    projects.forEach((p) => map.set(p.id, p));
    return map;
  }, [projects]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((t) => {
      if (selectedProjectId !== 'all' && t.projectId !== selectedProjectId) return false;
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
      if (q) {
        const projName = projectMap.get(t.projectId)?.name.toLowerCase() || '';
        return (
          t.title.toLowerCase().includes(q) ||
          (t.description || '').toLowerCase().includes(q) ||
          projName.includes(q)
        );
      }
      return true;
    });
  }, [tasks, selectedProjectId, priorityFilter, searchQuery, projectMap]);

  // Progress bar stats
  const { progressPercent, remainingTasks, milestoneDays } = useMemo(() => {
    const total = filteredTasks.length;
    const done = filteredTasks.filter((t) => t.status === 'done' || t.completed).length;
    const activeProj =
      selectedProjectId !== 'all' ? projectMap.get(selectedProjectId) : projects[0];
    return {
      progressPercent: total > 0 ? Math.round((done / total) * 100) : 0,
      remainingTasks: total - done,
      milestoneDays: activeProj?.milestoneDaysLeft ?? 5,
    };
  }, [filteredTasks, selectedProjectId, projectMap, projects]);

  // Work hours stats
  const { totalWeekHours, categoryHours, peakDay } = useMemo(() => {
    const total = Number(workHours.reduce((sum, d) => sum + d.hours, 0).toFixed(1));
    const cats = { 研发编码: 0, 评审沟通: 0, 文档规划: 0 };
    let peak = workHours[0]?.day || '四';
    let maxH = -1;
    workHours.forEach((d) => {
      cats[d.category] = Number((cats[d.category] + d.hours).toFixed(1));
      if (d.hours > maxH) {
        maxH = d.hours;
        peak = d.day;
      }
    });
    return { totalWeekHours: total, categoryHours: cats, peakDay: peak };
  }, [workHours]);

  // Open task modal
  const openNewTaskModal = (defaultStatus: TaskStatus = 'todo') => {
    setEditingTask(null);
    setTTitle('');
    setTPriority('P1');
    setTStatus(defaultStatus);
    setTProjectId(
      selectedProjectId !== 'all' ? selectedProjectId : projects[0]?.id || 'proj-lifeos',
    );
    setTDueDate(todayISO);
    setTDueTime('18:00');
    setTSubDone('0');
    setTSubTotal('3');
    setTDesc('');
    setTaskModalOpen(true);
  };

  const openEditTaskModal = (task: WorkTask) => {
    setEditingTask(task);
    setTTitle(task.title);
    setTPriority(task.priority);
    setTStatus(task.status);
    setTProjectId(task.projectId);
    setTDueDate(task.dueDate);
    setTDueTime(task.dueTime);
    setTSubDone(String(task.subtasksDone ?? 0));
    setTSubTotal(String(task.subtasksTotal ?? 0));
    setTDesc(task.description || '');
    setTaskModalOpen(true);
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tTitle.trim()) return;
    const totalSub = Math.max(0, Number(tSubTotal) || 0);
    const doneSub = Math.min(totalSub, Math.max(0, Number(tSubDone) || 0));

    if (editingTask) {
      updateTask(editingTask.id, {
        title: tTitle.trim(),
        priority: tPriority,
        status: tStatus,
        completed: tStatus === 'done',
        projectId: tProjectId,
        dueDate: tDueDate,
        dueTime: tDueTime,
        subtasksDone: doneSub,
        subtasksTotal: totalSub,
        description: tDesc.trim() || undefined,
      });
    } else {
      addTask({
        title: tTitle,
        priority: tPriority,
        status: tStatus,
        projectId: tProjectId,
        dueDate: tDueDate,
        dueTime: tDueTime,
        subtasksDone: doneSub,
        subtasksTotal: totalSub,
        description: tDesc,
      });
    }
    touchSyncedAt();
    setTaskModalOpen(false);
  };

  const openNewProjectModal = () => {
    setEditingProject(null);
    setPName('');
    setPMilestoneDays('14');
    setProjectModalOpen(true);
  };

  const openEditProjectModal = (proj: WorkProject) => {
    setEditingProject(proj);
    setPName(proj.name);
    setPMilestoneDays(String(proj.milestoneDaysLeft ?? 14));
    setProjectModalOpen(true);
  };

  const handleSaveProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim()) return;
    const days = Math.max(1, Number(pMilestoneDays) || 14);
    if (editingProject) {
      updateProject(editingProject.id, { name: pName.trim(), milestoneDaysLeft: days });
    } else {
      addProject(pName, days);
    }
    touchSyncedAt();
    setProjectModalOpen(false);
  };

  const openHoursModal = () => {
    setHoursDraft(workHours.map((d) => String(d.hours)));
    setHoursModalOpen(true);
  };

  const handleSaveHours = (e: React.FormEvent) => {
    e.preventDefault();
    hoursDraft.forEach((val, idx) => {
      updateWorkHour(idx, Number(val) || 0);
    });
    touchSyncedAt();
    setHoursModalOpen(false);
  };

  // Native HTML5 Drag-and-Drop Handlers
  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    setDraggingTaskId(taskId);
    e.dataTransfer.setData('text/plain', taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = () => {
    setDraggingTaskId(null);
    setDragOverStatus(null);
  };

  const handleDragOverColumn = (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverStatus !== status) {
      setDragOverStatus(status);
    }
  };

  const handleDropOnColumn = (e: React.DragEvent, targetStatus: TaskStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain') || draggingTaskId;
    if (taskId) {
      moveTaskStatus(taskId, targetStatus);
      touchSyncedAt();
    }
    setDraggingTaskId(null);
    setDragOverStatus(null);
  };

  const formatDueLabel = (dueDate: string, dueTime: string) => {
    if (dueDate === todayISO) return `今天 ${dueTime}`;
    const parts = dueDate.split('-');
    if (parts.length === 3) return `${Number(parts[1])}月${Number(parts[2])}日`;
    return dueDate;
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-module-work shrink-0" />
            <h1 className="text-[22px] leading-7 font-bold text-ink">工作详情</h1>
          </div>
          <p className="text-[13px] text-muted mt-1">
            多项目任务看板（支持拖拽改变状态）、周度工时统计与工作复盘
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="inline-flex rounded-control bg-surface border border-line p-0.5 text-[12px]">
            <button
              type="button"
              onClick={() => setViewMode('board')}
              className={`px-3 py-1.5 rounded-[6px] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                viewMode === 'board'
                  ? 'bg-brand-soft text-brand-deep font-medium'
                  : 'text-muted hover:text-ink'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              看板
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 rounded-[6px] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                viewMode === 'list'
                  ? 'bg-brand-soft text-brand-deep font-medium'
                  : 'text-muted hover:text-ink'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              列表
            </button>
          </div>
          <button
            type="button"
            onClick={() => openNewTaskModal('todo')}
            className="h-9 px-4 rounded-control bg-brand hover:opacity-95 text-white text-[13px] font-medium inline-flex items-center gap-1.5 transition-opacity whitespace-nowrap"
          >
            <Plus className="w-4 h-4 stroke-[2]" />
            <span>新建任务</span>
          </button>
        </div>
      </div>

      {/* Project Tabs + Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-2.5">
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
          <button
            type="button"
            onClick={() => setSelectedProjectId('all')}
            className={`px-3 py-1.5 rounded-control text-[13px] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              selectedProjectId === 'all'
                ? 'bg-brand-soft text-brand-deep font-semibold'
                : 'text-muted hover:text-ink hover:bg-subtle'
            }`}
          >
            <span>全部项目</span>
            <span className="px-1.5 py-0.2 rounded-full bg-surface text-[11px] tabular-num border border-line">
              {tasks.length}
            </span>
          </button>

          {projects.map((proj) => {
            const count = tasks.filter((t) => t.projectId === proj.id).length;
            const active = selectedProjectId === proj.id;
            return (
              <div key={proj.id} className="inline-flex items-center group">
                <button
                  type="button"
                  onClick={() => setSelectedProjectId(proj.id)}
                  className={`px-3 py-1.5 rounded-control text-[13px] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-brand-soft text-brand-deep font-semibold'
                      : 'text-muted hover:text-ink hover:bg-subtle'
                  }`}
                >
                  <span>{proj.name}</span>
                  <span className="px-1.5 py-0.2 rounded-full bg-surface text-[11px] tabular-num border border-line">
                    {count}
                  </span>
                </button>
                {active && (
                  <button
                    type="button"
                    onClick={() => openEditProjectModal(proj)}
                    title="编辑项目"
                    className="p-1 ml-0.5 rounded text-muted hover:text-ink hover:bg-subtle"
                  >
                    <Edit3 className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索任务..."
              className="h-8 pl-8 pr-3 w-40 rounded-control bg-surface border border-line text-[12px] text-ink placeholder:text-muted focus:outline-none focus:border-brand"
            />
          </div>
          <select
            aria-label="按优先级筛选"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as 'all' | TaskPriority)}
            className="h-8 px-2.5 rounded-control bg-surface border border-line text-[12px] text-ink focus:outline-none focus:border-brand"
          >
            <option value="all">全部优先级</option>
            <option value="P0">仅 P0（紧急）</option>
            <option value="P1">仅 P1（高优）</option>
            <option value="P2">仅 P2（常规）</option>
          </select>
          <button
            type="button"
            onClick={openNewProjectModal}
            className="h-8 px-3 rounded-control bg-surface border border-line hover:bg-subtle text-[12px] font-medium text-ink inline-flex items-center gap-1 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>新建项目</span>
          </button>
        </div>
      </div>

      {/* Project Overall Progress Strip */}
      <div className="bg-surface border border-line rounded-card px-5 py-3.5 shadow-card flex flex-wrap items-center gap-4">
        <span className="text-[13px] font-medium text-ink tabular-num shrink-0">
          整体进度 ({progressPercent}%)
        </span>
        <div className="flex-1 min-w-[160px] h-2 bg-track rounded-full overflow-hidden">
          <div
            className="h-full bg-brand rounded-full transition-all"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <div className="flex items-center gap-4 text-[12px] text-muted shrink-0 tabular-num">
          <span>
            剩余任务：<strong className="text-ink font-semibold">{remainingTasks} 项</strong>
          </span>
          <span>
            距里程碑：<strong className="text-brand-deep font-semibold">{milestoneDays} 天</strong>
          </span>
        </div>
      </div>

      {/* Main Workspace: Kanban / List + Right Stats & Review */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left 9 cols: Kanban or List */}
        <div className="xl:col-span-9">
          {viewMode === 'board' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {KANBAN_COLUMNS.map((col) => {
                const colTasks = filteredTasks.filter((t) => t.status === col.status);
                const isDropOver = dragOverStatus === col.status;
                return (
                  <div
                    key={col.status}
                    data-kanban-col={col.status}
                    onDragOver={(e) => handleDragOverColumn(e, col.status)}
                    onDragLeave={() => {
                      if (dragOverStatus === col.status) setDragOverStatus(null);
                    }}
                    onDrop={(e) => handleDropOnColumn(e, col.status)}
                    className={`rounded-card border p-3 min-h-[420px] flex flex-col gap-3 transition-all ${
                      isDropOver
                        ? 'bg-brand-soft/60 border-brand border-dashed ring-2 ring-brand/25'
                        : 'bg-canvas border-line'
                    }`}
                  >
                    {/* Column Header */}
                    <div className="flex items-center justify-between px-1">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${col.dotClass}`} />
                        <span className="text-[13px] font-semibold text-ink">{col.label}</span>
                        <span className="px-1.5 py-0.5 rounded-full bg-surface border border-line text-[11px] text-muted tabular-num">
                          {colTasks.length}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => openNewTaskModal(col.status)}
                        aria-label={`在${col.label}列新建任务`}
                        className="w-6 h-6 rounded-md text-muted hover:text-ink hover:bg-surface flex items-center justify-center transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Cards */}
                    <div className="flex flex-col gap-2.5 flex-1">
                      {colTasks.length === 0 ? (
                        <div className="flex-1 min-h-[120px] rounded-control border border-dashed border-line flex items-center justify-center text-[12px] text-muted px-3 text-center">
                          拖拽任务至此列
                        </div>
                      ) : (
                        colTasks.map((task) => {
                          const subTotal = task.subtasksTotal || 0;
                          const subDone = task.subtasksDone || 0;
                          const subPercent =
                            subTotal > 0 ? Math.round((subDone / subTotal) * 100) : 0;
                          const isDragging = draggingTaskId === task.id;
                          return (
                            <article
                              key={task.id}
                              draggable
                              data-task-id={task.id}
                              onDragStart={(e) => handleDragStart(e, task.id)}
                              onDragEnd={handleDragEnd}
                              className={`bg-surface border border-line rounded-control p-3.5 shadow-card flex flex-col gap-2.5 cursor-grab active:cursor-grabbing hover:border-brand/50 transition-all group ${
                                isDragging ? 'opacity-45 scale-[0.98]' : ''
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-start gap-1.5 min-w-0">
                                  <GripVertical className="w-3.5 h-3.5 text-muted/60 mt-0.5 shrink-0" />
                                  <h3
                                    className={`text-[13px] font-medium leading-snug break-words ${
                                      task.status === 'done'
                                        ? 'text-muted line-through'
                                        : 'text-ink'
                                    }`}
                                  >
                                    {task.title}
                                  </h3>
                                </div>
                                <div className="flex items-center gap-0.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => openEditTaskModal(task)}
                                    aria-label={`编辑任务 ${task.title}`}
                                    className="p-1 rounded text-muted hover:text-ink hover:bg-subtle transition-colors"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      deleteTask(task.id);
                                      touchSyncedAt();
                                    }}
                                    aria-label={`删除任务 ${task.title}`}
                                    className="p-1 rounded text-muted hover:text-status-danger hover:bg-subtle transition-colors"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>

                              <div className="flex items-center justify-between gap-2 text-[11px]">
                                <span
                                  className={`px-1.5 py-0.5 rounded border font-semibold tabular-num ${PRIORITY_STYLE[task.priority]}`}
                                >
                                  {task.priority}
                                </span>
                                <span className="inline-flex items-center gap-1 text-muted tabular-num">
                                  {task.status === 'done' ? (
                                    <CheckCircle2 className="w-3 h-3 text-status-success" />
                                  ) : task.dueDate === todayISO ? (
                                    <Clock className="w-3 h-3 text-brand" />
                                  ) : (
                                    <Calendar className="w-3 h-3" />
                                  )}
                                  {formatDueLabel(task.dueDate, task.dueTime)}
                                </span>
                              </div>

                              {subTotal > 0 && (
                                <div className="flex flex-col gap-1 pt-0.5">
                                  <div className="flex items-center justify-between text-[11px] text-muted tabular-num">
                                    <span>子任务</span>
                                    <span>
                                      {subDone}/{subTotal}
                                    </span>
                                  </div>
                                  <div className="w-full h-1.5 bg-track rounded-full overflow-hidden">
                                    <div
                                      className={`h-full rounded-full ${col.barClass}`}
                                      style={{ width: `${subPercent}%` }}
                                    />
                                  </div>
                                </div>
                              )}
                            </article>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* List View */
            <div className="bg-surface border border-line rounded-card shadow-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse">
                  <thead>
                    <tr className="border-b border-line bg-canvas text-[12px] text-muted">
                      <th className="text-left font-medium py-3 px-4 w-10">完成</th>
                      <th className="text-left font-medium py-3 px-3">任务名称</th>
                      <th className="text-left font-medium py-3 px-3">所属项目</th>
                      <th className="text-left font-medium py-3 px-3">优先级</th>
                      <th className="text-left font-medium py-3 px-3">状态</th>
                      <th className="text-left font-medium py-3 px-3">截止时间</th>
                      <th className="text-right font-medium py-3 px-4">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line text-[13px]">
                    {filteredTasks.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-10 text-center text-muted">
                          暂无匹配的任务，请调整筛选条件或新建任务。
                        </td>
                      </tr>
                    ) : (
                      filteredTasks.map((task) => (
                        <tr key={task.id} className="hover:bg-canvas/70 transition-colors">
                          <td className="py-3 px-4">
                            <input
                              type="checkbox"
                              checked={task.completed}
                              onChange={() => {
                                toggleTask(task.id);
                                touchSyncedAt();
                              }}
                              className="w-4 h-4 rounded accent-brand cursor-pointer"
                            />
                          </td>
                          <td className="py-3 px-3 font-medium text-ink">
                            <span className={task.completed ? 'line-through text-muted' : ''}>
                              {task.title}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-[12px] text-muted">
                            {projectMap.get(task.projectId)?.name || '默认项目'}
                          </td>
                          <td className="py-3 px-3">
                            <span
                              className={`px-2 py-0.5 rounded border text-[11px] font-semibold ${PRIORITY_STYLE[task.priority]}`}
                            >
                              {task.priority}
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            <select
                              value={task.status}
                              onChange={(e) => {
                                moveTaskStatus(task.id, e.target.value as TaskStatus);
                                touchSyncedAt();
                              }}
                              className="h-7 px-2 rounded-md bg-canvas border border-line text-[12px] text-ink focus:outline-none focus:border-brand"
                            >
                              {KANBAN_COLUMNS.map((c) => (
                                <option key={c.status} value={c.status}>
                                  {c.label}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-3 px-3 text-[12px] text-muted tabular-num">
                            {formatDueLabel(task.dueDate, task.dueTime)}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => openEditTaskModal(task)}
                                className="p-1.5 rounded-md text-muted hover:text-ink hover:bg-subtle"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  deleteTask(task.id);
                                  touchSyncedAt();
                                }}
                                className="p-1.5 rounded-md text-muted hover:text-status-danger hover:bg-subtle"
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
            </div>
          )}
        </div>

        {/* Right 3 cols: Work Hours + Weekly Review */}
        <div className="xl:col-span-3 flex flex-col gap-5">
          {/* Weekly Work Hours */}
          <section className="bg-surface border border-line rounded-card p-5 shadow-card flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-semibold text-ink">本周工时统计</h2>
              <button
                type="button"
                onClick={openHoursModal}
                className="text-[12px] text-brand-deep hover:underline"
              >
                调整
              </button>
            </div>

            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[28px] leading-8 font-bold text-ink tabular-num">
                {totalWeekHours}h
              </span>
              <span className="text-[12px] text-muted tabular-num">目标 40h</span>
            </div>

            <div className="h-32 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={[...workHours]} barCategoryGap="24%">
                  <XAxis
                    dataKey="day"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: 'var(--color-text-secondary)', fontSize: 11 }}
                  />
                  <YAxis hide domain={[0, 'dataMax + 1']} />
                  <Tooltip
                    cursor={{ fill: 'var(--color-subtle)' }}
                    contentStyle={{
                      backgroundColor: 'var(--color-surface)',
                      borderColor: 'var(--color-border)',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: 'var(--color-text-primary)',
                    }}
                    formatter={(value: number) => [`${value} 小时`, '工时']}
                  />
                  <Bar dataKey="hours" radius={[4, 4, 0, 0]} isAnimationActive={false}>
                    {workHours.map((entry) => (
                      <Cell
                        key={entry.day}
                        fill={
                          entry.day === peakDay ? 'var(--color-primary)' : 'var(--color-work)'
                        }
                        fillOpacity={entry.day === peakDay ? 1 : 0.72}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="flex flex-col gap-1.5 pt-2 border-t border-line text-[12px]">
              {(
                [
                  { label: '研发编码', color: 'bg-brand' },
                  { label: '评审沟通', color: 'bg-muted' },
                  { label: '文档规划', color: 'bg-line' },
                ] as const
              ).map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-muted">
                    <span className={`w-2 h-2 rounded-full ${item.color}`} />
                    {item.label}
                  </span>
                  <span className="font-medium text-ink tabular-num">
                    {categoryHours[item.label]}h
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Weekly Review */}
          <section className="bg-surface border border-line rounded-card p-5 shadow-card flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-semibold text-ink">本周复盘</h2>
              <span className="px-2 py-0.5 rounded-full bg-brand-soft text-brand-deep text-[11px] tabular-num">
                {reviewNotice ? '已保存' : `同步 ${weeklyReviewSavedAt}`}
              </span>
            </div>

            <textarea
              rows={7}
              value={reviewDraft}
              onChange={(e) => {
                setReviewDraft(e.target.value);
                setReviewNotice(false);
              }}
              placeholder="记录本周核心进展、待优化项与下周重点..."
              className="w-full p-3 rounded-control bg-canvas border border-line text-[12px] leading-6 text-ink focus:outline-none focus:border-brand resize-none"
            />

            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] text-muted tabular-num">
                字数 {reviewDraft.trim().length} 字
              </span>
              <button
                type="button"
                onClick={() => {
                  saveWeeklyReview(reviewDraft);
                  touchSyncedAt();
                  setReviewNotice(true);
                }}
                className="h-8 px-3.5 rounded-control bg-surface border border-line hover:bg-subtle text-[12px] font-medium text-ink transition-colors"
              >
                保存复盘
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Modal: Create / Edit Task */}
      <ModalDialog
        open={taskModalOpen}
        title={editingTask ? '编辑工作任务' : '新建工作任务'}
        subtitle="任务修改与状态变化实时同步至总览控制台"
        onClose={() => setTaskModalOpen(false)}
      >
        <form onSubmit={handleSaveTask} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
            任务标题
            <input
              type="text"
              required
              autoFocus
              value={tTitle}
              onChange={(e) => setTTitle(e.target.value)}
              placeholder="例如：完成理财流水筛选联调"
              className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
            />
          </label>

          <div className="grid grid-cols-3 gap-3">
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              所属项目
              <select
                value={tProjectId}
                onChange={(e) => setTProjectId(e.target.value)}
                className="h-9 px-2.5 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              优先级
              <select
                value={tPriority}
                onChange={(e) => setTPriority(e.target.value as TaskPriority)}
                className="h-9 px-2.5 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
              >
                <option value="P0">P0（紧急）</option>
                <option value="P1">P1（高优）</option>
                <option value="P2">P2（常规）</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              看板状态
              <select
                value={tStatus}
                onChange={(e) => setTStatus(e.target.value as TaskStatus)}
                className="h-9 px-2.5 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
              >
                {KANBAN_COLUMNS.map((c) => (
                  <option key={c.status} value={c.status}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted sm:col-span-2">
              截止日期
              <input
                type="date"
                required
                value={tDueDate}
                onChange={(e) => setTDueDate(e.target.value)}
                className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink tabular-num focus:outline-none focus:border-brand"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              时间
              <input
                type="time"
                value={tDueTime}
                onChange={(e) => setTDueTime(e.target.value)}
                className="h-9 px-2.5 rounded-control bg-canvas border border-line text-[13px] text-ink tabular-num focus:outline-none focus:border-brand"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
              子任务 (已完/总)
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min="0"
                  value={tSubDone}
                  onChange={(e) => setTSubDone(e.target.value)}
                  className="h-9 w-full px-2 rounded-control bg-canvas border border-line text-[12px] text-ink tabular-num focus:outline-none focus:border-brand"
                />
                <span className="text-muted">/</span>
                <input
                  type="number"
                  min="0"
                  value={tSubTotal}
                  onChange={(e) => setTSubTotal(e.target.value)}
                  className="h-9 w-full px-2 rounded-control bg-canvas border border-line text-[12px] text-ink tabular-num focus:outline-none focus:border-brand"
                />
              </div>
            </label>
          </div>

          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
            备注说明（可选）
            <textarea
              rows={3}
              value={tDesc}
              onChange={(e) => setTDesc(e.target.value)}
              placeholder="补充验收标准或依赖说明..."
              className="p-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand resize-none"
            />
          </label>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setTaskModalOpen(false)}
              className="h-9 px-4 rounded-control border border-line text-[13px] text-muted hover:text-ink hover:bg-subtle"
            >
              取消
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-control bg-brand text-white text-[13px] font-medium hover:opacity-95"
            >
              {editingTask ? '保存修改' : '创建任务'}
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Modal: Create / Edit Project */}
      <ModalDialog
        open={projectModalOpen}
        title={editingProject ? '编辑项目' : '新建项目'}
        subtitle="多项目分类管理看板任务与里程碑倒计时"
        onClose={() => setProjectModalOpen(false)}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSaveProject} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
            项目名称
            <input
              type="text"
              required
              autoFocus
              value={pName}
              onChange={(e) => setPName(e.target.value)}
              placeholder="例如：Q4 性能优化专项"
              className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink focus:outline-none focus:border-brand"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-muted">
            距离下个里程碑天数
            <input
              type="number"
              min="1"
              value={pMilestoneDays}
              onChange={(e) => setPMilestoneDays(e.target.value)}
              className="h-9 px-3 rounded-control bg-canvas border border-line text-[13px] text-ink tabular-num focus:outline-none focus:border-brand"
            />
          </label>
          <div className="flex items-center justify-between pt-2">
            {editingProject && projects.length > 1 ? (
              <button
                type="button"
                onClick={() => {
                  deleteProject(editingProject.id);
                  setSelectedProjectId('all');
                  touchSyncedAt();
                  setProjectModalOpen(false);
                }}
                className="h-9 px-3 rounded-control text-[12px] text-status-danger hover:bg-status-danger/10"
              >
                删除项目
              </button>
            ) : (
              <span />
            )}
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setProjectModalOpen(false)}
                className="h-9 px-4 rounded-control border border-line text-[13px] text-muted hover:text-ink hover:bg-subtle"
              >
                取消
              </button>
              <button
                type="submit"
                className="h-9 px-4 rounded-control bg-brand text-white text-[13px] font-medium hover:opacity-95"
              >
                {editingProject ? '保存项目' : '创建项目'}
              </button>
            </div>
          </div>
        </form>
      </ModalDialog>

      {/* Modal: Edit Work Hours */}
      <ModalDialog
        open={hoursModalOpen}
        title="调整本周每日工时"
        subtitle="实时更新本周工时统计柱状图与分类占比"
        onClose={() => setHoursModalOpen(false)}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSaveHours} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            {workHours.map((item, idx) => (
              <label
                key={item.day}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-control bg-canvas border border-line text-[13px]"
              >
                <span className="text-muted">周{item.day}</span>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="24"
                  value={hoursDraft[idx] ?? '0'}
                  onChange={(e) =>
                    setHoursDraft((prev) =>
                      prev.map((v, i) => (i === idx ? e.target.value : v)),
                    )
                  }
                  className="w-20 h-7 px-2 rounded bg-surface border border-line text-right text-ink tabular-num focus:outline-none focus:border-brand"
                />
              </label>
            ))}
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setHoursModalOpen(false)}
              className="h-9 px-4 rounded-control border border-line text-[13px] text-muted hover:text-ink hover:bg-subtle"
            >
              取消
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-control bg-brand text-white text-[13px] font-medium hover:opacity-95"
            >
              保存工时
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
};
