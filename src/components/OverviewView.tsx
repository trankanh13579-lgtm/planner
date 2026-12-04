import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  MapPin,
  Plus,
} from 'lucide-react';
import { AssignmentItem, NavTab, ScheduleItem, TaskItem } from '../types/planner';
import {
  compareDateTimeAsc,
  formatDateVi,
  getDayLabel,
  getDeadlineInfo,
  getTodayDayOfWeek,
} from '../utils/date';

interface OverviewViewProps {
  schedules: ScheduleItem[];
  assignments: AssignmentItem[];
  tasks: TaskItem[];
  onNavigate: (tab: NavTab) => void;
  onToggleTask: (id: string) => void;
  onToggleAssignment: (id: string) => void;
  onQuickAddSchedule: () => void;
  onQuickAddAssignment: () => void;
  onQuickAddTask: () => void;
}

export function OverviewView({
  schedules,
  assignments,
  tasks,
  onNavigate,
  onToggleTask,
  onToggleAssignment,
  onQuickAddSchedule,
  onQuickAddAssignment,
  onQuickAddTask,
}: OverviewViewProps) {
  const uniqueSubjects = new Set(
    schedules.map((s) => s.subject.trim().toLowerCase()).filter(Boolean)
  );
  const subjectCount = uniqueSubjects.size;

  const pendingAssignments = assignments.filter((a) => !a.completed);
  const completedAssignments = assignments.filter((a) => a.completed);

  const upcomingTasks = tasks
    .filter((t) => {
      if (t.completed) return false;
      const info = getDeadlineInfo(t.dueDate, t.dueTime, t.completed);
      return info.isDueSoon;
    })
    .sort((a, b) => compareDateTimeAsc(a.dueDate, a.dueTime, b.dueDate, b.dueTime));

  const upcomingAssignments = pendingAssignments
    .filter((a) => getDeadlineInfo(a.dueDate, a.dueTime, a.completed).isDueSoon)
    .sort((a, b) => compareDateTimeAsc(a.dueDate, a.dueTime, b.dueDate, b.dueTime));

  const todayDay = getTodayDayOfWeek();
  const todayClasses = schedules
    .filter((s) => s.dayOfWeek === todayDay)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const statItems = [
    {
      label: 'Số môn học',
      value: subjectCount,
      detail: `${schedules.length} buổi học mỗi tuần`,
      actionLabel: 'Xem thời khóa biểu',
      targetTab: 'schedule' as NavTab,
      accent: 'text-[#1D4ED8]',
      surface: 'bg-[#EFF6FF]',
      icon: BookOpen,
    },
    {
      label: 'Bài tập chưa hoàn thành',
      value: pendingAssignments.length,
      detail:
        upcomingAssignments.length > 0
          ? `${upcomingAssignments.length} bài sắp đến hạn`
          : 'Không có bài gấp',
      actionLabel: 'Quản lý bài tập',
      targetTab: 'assignments' as NavTab,
      accent: pendingAssignments.length > 0 ? 'text-[#D97706]' : 'text-[#1D4ED8]',
      surface: pendingAssignments.length > 0 ? 'bg-[#FFFBEB]' : 'bg-[#EFF6FF]',
      icon: Clock,
    },
    {
      label: 'Bài tập đã hoàn thành',
      value: completedAssignments.length,
      detail:
        assignments.length > 0
          ? `Hoàn thành ${Math.round((completedAssignments.length / assignments.length) * 100)}% tổng số bài`
          : 'Chưa có bài tập nào',
      actionLabel: 'Xem bài tập',
      targetTab: 'assignments' as NavTab,
      accent: 'text-[#16A34A]',
      surface: 'bg-[#F0FDF4]',
      icon: CheckCircle2,
    },
    {
      label: 'Công việc sắp đến hạn',
      value: upcomingTasks.length,
      detail: `${tasks.filter((t) => !t.completed).length} công việc chưa xong`,
      actionLabel: 'Mở danh sách việc',
      targetTab: 'tasks' as NavTab,
      accent: upcomingTasks.length > 0 ? 'text-[#D97706]' : 'text-[#1D4ED8]',
      surface: upcomingTasks.length > 0 ? 'bg-[#FFFBEB]' : 'bg-[#EFF6FF]',
      icon: AlertCircle,
    },
  ];

  return (
    <div className="space-y-6">
      {/* 4-column KPI Strip */}
      <section aria-label="Thống kê học tập">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {statItems.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="bg-white border border-[#DCE9F8] rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-[#93C5FD] transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[13px] font-medium text-[#475569]">{item.label}</p>
                    <p className="mt-2 text-3xl font-bold tracking-tight text-[#0F172A] tabular-nums">
                      {item.value}
                    </p>
                  </div>
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${item.surface} ${item.accent}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                </div>

                <div className="pt-3 border-t border-[#EFF6FF] flex items-center justify-between gap-2 text-xs">
                  <span className="text-[#64748B] truncate">{item.detail}</span>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.targetTab)}
                    className="font-medium text-[#2563EB] hover:text-[#1D4ED8] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                  >
                    <span>Chi tiết</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Main 2-column workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Upcoming Personal Tasks & Urgent Assignments */}
        <section className="lg:col-span-7 bg-white border border-[#DCE9F8] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E6F0FC] flex flex-wrap items-center justify-between gap-3 bg-[#F8FBFF]">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">
                Công việc &amp; hạn nộp sắp tới
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Hiển thị công việc cá nhân và bài tập đến hạn trong 5 ngày tới
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onQuickAddTask}
                className="min-h-[36px] px-3 py-1.5 text-xs font-medium text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Thêm công việc</span>
              </button>
            </div>
          </div>

          {upcomingTasks.length === 0 && upcomingAssignments.length === 0 ? (
            <div className="p-8 text-center">
              <div className="w-11 h-11 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <p className="mt-3 text-sm font-medium text-[#0F172A]">
                Tuyệt vời! Bạn chưa có việc gấp nào sắp đến hạn
              </p>
              <p className="mt-1 text-xs text-[#64748B]">
                Hãy thêm công việc cá nhân hoặc bài tập mới để theo dõi tiến độ học tập.
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={onQuickAddTask}
                  className="min-h-[40px] px-4 py-2 text-xs font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Thêm công việc mới
                </button>
                <button
                  type="button"
                  onClick={onQuickAddAssignment}
                  className="min-h-[40px] px-4 py-2 text-xs font-medium text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Thêm bài tập
                </button>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-[#EFF6FF]">
              {upcomingTasks.map((task) => {
                const deadline = getDeadlineInfo(task.dueDate, task.dueTime, task.completed);
                const statusColor =
                  deadline.tone === 'danger' ? 'text-[#DC2626]' : 'text-[#D97706]';

                return (
                  <div
                    key={task.id}
                    className="px-5 py-3.5 flex items-start gap-3.5 hover:bg-[#F8FBFF] transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      aria-label={`Đánh dấu hoàn thành: ${task.title}`}
                      className="mt-0.5 w-5 h-5 rounded-md border border-[#93C5FD] bg-white hover:border-[#2563EB] flex items-center justify-center shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                    >
                      {task.completed && <Check className="w-3.5 h-3.5 text-[#2563EB]" />}
                    </button>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-[#0F172A] leading-snug">
                        {task.title}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#64748B]">
                        <span>Công việc cá nhân</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {formatDateVi(task.dueDate)}
                          {task.dueTime ? ` ${task.dueTime}` : ''}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className={`font-medium ${statusColor}`}>{deadline.label}</span>
                      </div>
                    </div>
                  </div>
                );
              })}

              {upcomingAssignments.map((assignment) => {
                const deadline = getDeadlineInfo(
                  assignment.dueDate,
                  assignment.dueTime,
                  assignment.completed
                );
                const statusColor =
                  deadline.tone === 'danger' ? 'text-[#DC2626]' : 'text-[#D97706]';

                return (
                  <div
                    key={assignment.id}
                    className="px-5 py-3.5 flex items-start gap-3.5 hover:bg-[#F8FBFF] transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleAssignment(assignment.id)}
                      aria-label={`Đánh dấu hoàn thành bài tập: ${assignment.title}`}
                      className="mt-0.5 w-5 h-5 rounded-md border border-[#93C5FD] bg-white hover:border-[#2563EB] flex items-center justify-center shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                    >
                      {assignment.completed && (
                        <Check className="w-3.5 h-3.5 text-[#2563EB]" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-[#0F172A] leading-snug">
                        {assignment.title}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#64748B]">
                        <span className="text-[#1D4ED8] font-medium">
                          Bài tập: {assignment.subject}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {formatDateVi(assignment.dueDate)}
                          {assignment.dueTime ? ` ${assignment.dueTime}` : ''}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className={`font-medium ${statusColor}`}>{deadline.label}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="px-5 py-3 border-t border-[#EFF6FF] bg-[#F8FBFF]/60 flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => onNavigate('tasks')}
              className="font-medium text-[#2563EB] hover:text-[#1D4ED8] inline-flex items-center gap-1"
            >
              <span>Tất cả công việc</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('assignments')}
              className="font-medium text-[#2563EB] hover:text-[#1D4ED8] inline-flex items-center gap-1"
            >
              <span>Tất cả bài tập</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

        {/* Today's Class Schedule */}
        <section className="lg:col-span-5 bg-white border border-[#DCE9F8] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E6F0FC] flex items-center justify-between gap-3 bg-[#F8FBFF]">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">
                Lịch học hôm nay ({getDayLabel(todayDay)})
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                {todayClasses.length > 0
                  ? `Có ${todayClasses.length} tiết học được lên lịch`
                  : 'Hôm nay bạn không có lịch học trên lớp'}
              </p>
            </div>
            <button
              type="button"
              onClick={onQuickAddSchedule}
              className="min-h-[36px] px-3 py-1.5 text-xs font-medium text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm lịch</span>
            </button>
          </div>

          {todayClasses.length === 0 ? (
            <div className="p-8 text-center">
              <div className="w-11 h-11 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mx-auto">
                <Calendar className="w-5 h-5" />
              </div>
              <p className="mt-3 text-sm font-medium text-[#0F172A]">
                Hôm nay trống lịch học
              </p>
              <p className="mt-1 text-xs text-[#64748B]">
                Bạn có thể tranh thủ ôn tập bài cũ hoặc xem toàn bộ tuần học.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('schedule')}
                className="mt-4 min-h-[40px] px-4 py-2 text-xs font-medium text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Mở thời khóa biểu tuần
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#EFF6FF]">
              {todayClasses.map((cls) => (
                <div
                  key={cls.id}
                  className="px-5 py-3.5 flex items-start justify-between gap-4 hover:bg-[#F8FBFF] transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0F172A] truncate">
                      {cls.subject}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#64748B]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#3B82F6]" />
                        <span>{cls.location}</span>
                      </span>
                      {cls.lecturer && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{cls.lecturer}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="font-mono text-xs font-medium text-[#1D4ED8] tabular-nums">
                      {cls.startTime} – {cls.endTime}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="px-5 py-3 border-t border-[#EFF6FF] bg-[#F8FBFF]/60 flex items-center justify-between text-xs">
            <span className="text-[#64748B]">
              Tổng số môn học: <strong className="text-[#0F172A] tabular-nums">{subjectCount}</strong>
            </span>
            <button
              type="button"
              onClick={() => onNavigate('schedule')}
              className="font-medium text-[#2563EB] hover:text-[#1D4ED8] inline-flex items-center gap-1"
            >
              <span>Xem cả tuần</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
