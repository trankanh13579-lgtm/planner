import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckSquare,
  GraduationCap,
  LayoutDashboard,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { AssignmentsView } from './components/AssignmentsView';
import { ConfirmDialog } from './components/ConfirmDialog';
import { OverviewView } from './components/OverviewView';
import { ScheduleView } from './components/ScheduleView';
import { TasksView } from './components/TasksView';
import {
  AssignmentItem,
  NavTab,
  PlannerState,
  ScheduleItem,
  TaskItem,
} from './types/planner';
import { formatTodayHeaderVi, getDeadlineInfo } from './utils/date';
import {
  generateId,
  loadPlannerState,
  resetToSampleData,
  savePlannerState,
} from './utils/storage';

const TAB_META: Record<
  NavTab,
  { title: string; subtitle: string; ctaLabel: string }
> = {
  overview: {
    title: 'Tổng quan học tập',
    subtitle: 'Theo dõi môn học, bài tập và các công việc sắp đến hạn',
    ctaLabel: 'Thêm bài tập',
  },
  schedule: {
    title: 'Thời khóa biểu',
    subtitle: 'Quản lý lịch học các môn theo từng thứ trong tuần',
    ctaLabel: 'Thêm lịch học',
  },
  assignments: {
    title: 'Bài tập môn học',
    subtitle: 'Ghi chú bài tập cần làm, hạn nộp và đánh dấu hoàn thành',
    ctaLabel: 'Thêm bài tập',
  },
  tasks: {
    title: 'Công việc cá nhân',
    subtitle: 'Quản lý danh sách công việc sinh viên và theo dõi hạn chót',
    ctaLabel: 'Thêm công việc',
  },
};

export default function App() {
  const [state, setState] = useState<PlannerState>(() => loadPlannerState());
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [pendingQuickAdd, setPendingQuickAdd] = useState<NavTab | null>(null);

  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    savePlannerState(state);
  }, [state]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  // Schedule CRUD
  const handleAddSchedule = (item: Omit<ScheduleItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      schedules: [...prev.schedules, { ...item, id: generateId('sch') }],
    }));
    showToast(`Đã thêm lịch học môn ${item.subject}`);
  };

  const handleUpdateSchedule = (updated: ScheduleItem) => {
    setState((prev) => ({
      ...prev,
      schedules: prev.schedules.map((s) => (s.id === updated.id ? updated : s)),
    }));
    showToast(`Đã cập nhật lịch học môn ${updated.subject}`);
  };

  const handleDeleteSchedule = (id: string) => {
    setState((prev) => ({
      ...prev,
      schedules: prev.schedules.filter((s) => s.id !== id),
    }));
    showToast('Đã xóa buổi học khỏi thời khóa biểu');
  };

  // Assignment CRUD
  const handleAddAssignment = (item: Omit<AssignmentItem, 'id' | 'createdAt'>) => {
    setState((prev) => ({
      ...prev,
      assignments: [
        ...prev.assignments,
        {
          ...item,
          id: generateId('asg'),
          createdAt: new Date().toISOString(),
        },
      ],
    }));
    showToast('Đã thêm bài tập mới');
  };

  const handleUpdateAssignment = (updated: AssignmentItem) => {
    setState((prev) => ({
      ...prev,
      assignments: prev.assignments.map((a) => (a.id === updated.id ? updated : a)),
    }));
    showToast('Đã cập nhật bài tập');
  };

  const handleToggleAssignment = (id: string) => {
    setState((prev) => ({
      ...prev,
      assignments: prev.assignments.map((a) =>
        a.id === id ? { ...a, completed: !a.completed } : a
      ),
    }));
  };

  const handleDeleteAssignment = (id: string) => {
    setState((prev) => ({
      ...prev,
      assignments: prev.assignments.filter((a) => a.id !== id),
    }));
    showToast('Đã xóa bài tập');
  };

  // Task CRUD
  const handleAddTask = (item: Omit<TaskItem, 'id' | 'createdAt'>) => {
    setState((prev) => ({
      ...prev,
      tasks: [
        ...prev.tasks,
        {
          ...item,
          id: generateId('tsk'),
          createdAt: new Date().toISOString(),
        },
      ],
    }));
    showToast('Đã thêm công việc mới');
  };

  const handleUpdateTask = (updated: TaskItem) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === updated.id ? updated : t)),
    }));
    showToast('Đã cập nhật công việc');
  };

  const handleToggleTask = (id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      ),
    }));
  };

  const handleDeleteTask = (id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
    showToast('Đã xóa công việc');
  };

  const handleResetSample = () => {
    const fresh = resetToSampleData();
    setState(fresh);
    setResetConfirmOpen(false);
    showToast('Đã khôi phục dữ liệu mẫu');
  };

  const openQuickScheduleModal = () => {
    setActiveTab('schedule');
    setPendingQuickAdd('schedule');
  };

  const openQuickAssignmentModal = () => {
    setActiveTab('assignments');
    setPendingQuickAdd('assignments');
  };

  const openQuickTaskModal = () => {
    setActiveTab('tasks');
    setPendingQuickAdd('tasks');
  };

  const handleHeaderPrimaryAction = () => {
    if (activeTab === 'schedule') {
      setPendingQuickAdd('schedule');
    } else if (activeTab === 'tasks') {
      setPendingQuickAdd('tasks');
    } else if (activeTab === 'assignments') {
      setPendingQuickAdd('assignments');
    } else {
      openQuickAssignmentModal();
    }
  };

  const subjectSuggestions = useMemo(() => {
    const unique = new Map<string, string>();
    state.schedules.forEach((s) => {
      const clean = s.subject.trim();
      if (clean && !unique.has(clean.toLowerCase())) {
        unique.set(clean.toLowerCase(), clean);
      }
    });
    return Array.from(unique.values());
  }, [state.schedules]);

  const navCounts = useMemo(() => {
    const pendingAssignments = state.assignments.filter((a) => !a.completed).length;
    const dueSoonTasks = state.tasks.filter(
      (t) => !t.completed && getDeadlineInfo(t.dueDate, t.dueTime, false).isDueSoon
    ).length;
    return {
      subjects: subjectSuggestions.length,
      pendingAssignments,
      dueSoonTasks,
    };
  }, [state.assignments, state.tasks, subjectSuggestions.length]);

  const navItems: {
    id: NavTab;
    label: string;
    mobileLabel: string;
    icon: typeof LayoutDashboard;
    count?: number;
  }[] = [
    {
      id: 'overview',
      label: 'Tổng quan',
      mobileLabel: 'Tổng quan',
      icon: LayoutDashboard,
    },
    {
      id: 'schedule',
      label: 'Thời khóa biểu',
      mobileLabel: 'Lịch học',
      icon: Calendar,
      count: navCounts.subjects,
    },
    {
      id: 'assignments',
      label: 'Bài tập',
      mobileLabel: 'Bài tập',
      icon: BookOpen,
      count: navCounts.pendingAssignments,
    },
    {
      id: 'tasks',
      label: 'Công việc',
      mobileLabel: 'Công việc',
      icon: CheckSquare,
      count: navCounts.dueSoonTasks,
    },
  ];

  const currentMeta = TAB_META[activeTab];
  const todayFormatted = formatTodayHeaderVi();

  return (
    <div className="min-h-screen bg-[#F6FAFF] text-[#0F172A] flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-white border-r border-[#DCE9F8] z-20">
        <div className="h-16 px-5 border-b border-[#E6F0FC] flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] flex items-center justify-center shrink-0">
            <GraduationCap className="w-4 h-4" />
          </div>
          <span className="text-base font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0">
            Student Planner
          </span>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1" aria-label="Điều hướng chính">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`w-full min-h-[42px] px-3.5 py-2.5 rounded-lg text-sm font-medium flex items-center justify-between gap-3 transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                    : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FBFF]'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active ? 'text-[#2563EB]' : 'text-[#64748B]'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.count === 'number' && (
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      active ? 'text-[#1D4ED8] font-semibold' : 'text-[#64748B]'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#E6F0FC] space-y-3">
          <p className="text-xs text-[#64748B] leading-relaxed">
            Dữ liệu học tập được lưu tự động trên trình duyệt của bạn.
          </p>
          <button
            type="button"
            onClick={() => setResetConfirmOpen(true)}
            className="w-full min-h-[38px] px-3 py-2 text-xs font-medium text-[#475569] bg-[#F8FBFF] border border-[#DCE9F8] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Khôi phục dữ liệu mẫu</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 md:pl-64 flex flex-col min-w-0 pb-20 md:pb-8">
        {/* Top Bar (Non-sticky on mobile to respect 15% mobile sticky budget) */}
        <header className="bg-white border-b border-[#DCE9F8] px-4 sm:px-6 lg:px-8 py-3.5 md:h-16 md:py-0 flex items-center justify-between gap-4">
          <div className="min-w-0 flex items-center gap-3">
            <div className="md:hidden w-8 h-8 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] flex items-center justify-center shrink-0">
              <GraduationCap className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-[#64748B]">
                <span className="md:hidden font-semibold text-[#0F172A]">
                  Student Planner
                </span>
                <span className="md:hidden" aria-hidden="true">
                  ·
                </span>
                <span className="truncate">{todayFormatted}</span>
              </div>
              <h1 className="text-base sm:text-lg font-bold text-[#0F172A] truncate">
                {currentMeta.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setResetConfirmOpen(true)}
              aria-label="Khôi phục dữ liệu mẫu"
              className="md:hidden min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-[#DCE9F8] bg-[#F8FBFF] text-[#475569] hover:text-[#1D4ED8]"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleHeaderPrimaryAction}
              className="min-h-[40px] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              <Plus className="w-4 h-4" />
              <span>{currentMeta.ctaLabel}</span>
            </button>
          </div>
        </header>

        {/* Page Viewport */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="mb-5">
            <p className="text-sm text-[#475569]">{currentMeta.subtitle}</p>
          </div>

          {activeTab === 'overview' && (
            <OverviewView
              schedules={state.schedules}
              assignments={state.assignments}
              tasks={state.tasks}
              onNavigate={setActiveTab}
              onToggleTask={handleToggleTask}
              onToggleAssignment={handleToggleAssignment}
              onQuickAddSchedule={openQuickScheduleModal}
              onQuickAddAssignment={openQuickAssignmentModal}
              onQuickAddTask={openQuickTaskModal}
            />
          )}

          {activeTab === 'schedule' && (
            <ScheduleView
              schedules={state.schedules}
              onAdd={handleAddSchedule}
              onUpdate={handleUpdateSchedule}
              onDelete={handleDeleteSchedule}
              autoOpenCreate={pendingQuickAdd === 'schedule'}
              onAutoOpenHandled={() => setPendingQuickAdd(null)}
            />
          )}

          {activeTab === 'assignments' && (
            <AssignmentsView
              assignments={state.assignments}
              subjectSuggestions={subjectSuggestions}
              onAdd={handleAddAssignment}
              onUpdate={handleUpdateAssignment}
              onToggle={handleToggleAssignment}
              onDelete={handleDeleteAssignment}
              autoOpenCreate={pendingQuickAdd === 'assignments'}
              onAutoOpenHandled={() => setPendingQuickAdd(null)}
            />
          )}

          {activeTab === 'tasks' && (
            <TasksView
              tasks={state.tasks}
              onAdd={handleAddTask}
              onUpdate={handleUpdateTask}
              onToggle={handleToggleTask}
              onDelete={handleDeleteTask}
              autoOpenCreate={pendingQuickAdd === 'tasks'}
              onAutoOpenHandled={() => setPendingQuickAdd(null)}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#DCE9F8] px-2 py-1 grid grid-cols-4 gap-1"
        aria-label="Điều hướng di động"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`min-h-[48px] px-1 py-1.5 rounded-lg flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                active ? 'text-[#1D4ED8] bg-[#EFF6FF]' : 'text-[#64748B]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.mobileLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 right-4 z-40 px-4 py-2.5 rounded-xl bg-[#0F172A] text-white text-xs font-medium shadow-lg"
        >
          {toastMessage}
        </div>
      )}

      {/* Reset Sample Data Confirmation */}
      <ConfirmDialog
        open={resetConfirmOpen}
        title="Khôi phục dữ liệu mẫu"
        message="Thao tác này sẽ thay thế toàn bộ thời khóa biểu, bài tập và công việc hiện tại bằng dữ liệu mẫu dành cho sinh viên năm nhất. Bạn có chắc muốn tiếp tục?"
        confirmLabel="Khôi phục"
        tone="primary"
        onConfirm={handleResetSample}
        onCancel={() => setResetConfirmOpen(false)}
      />
    </div>
  );
}
