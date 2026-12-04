import { AssignmentItem, PlannerState, ScheduleItem, TaskItem } from '../types/planner';
import { addDaysISO, getTodayDayOfWeek } from './date';

const STORAGE_KEYS = {
  INITIALIZED: 'student_planner_initialized_v1',
  SCHEDULES: 'student_planner_schedules_v1',
  ASSIGNMENTS: 'student_planner_assignments_v1',
  TASKS: 'student_planner_tasks_v1',
} as const;

export function createInitialSampleData(): PlannerState {
  const todayDay = getTodayDayOfWeek();
  const nextClassDay = todayDay === 8 ? 2 : ((todayDay + 1) as ScheduleItem['dayOfWeek']);

  const schedules: ScheduleItem[] = [
    {
      id: 'sch-1',
      subject: 'Giải tích 1',
      dayOfWeek: 2,
      startTime: '07:30',
      endTime: '09:30',
      location: 'Phòng B1-204',
      lecturer: 'TS. Nguyễn Văn Minh',
    },
    {
      id: 'sch-2',
      subject: 'Nhập môn Lập trình',
      dayOfWeek: 2,
      startTime: '13:30',
      endTime: '16:00',
      location: 'Phòng Lab A3-102',
      lecturer: 'ThS. Trần Thị Lan',
    },
    {
      id: 'sch-3',
      subject: 'Tiếng Anh học thuật 1',
      dayOfWeek: 3,
      startTime: '09:30',
      endTime: '11:30',
      location: 'Phòng C2-305',
      lecturer: 'Cô Phạm Hương Giang',
    },
    {
      id: 'sch-4',
      subject: 'Kinh tế vi mô',
      dayOfWeek: 4,
      startTime: '07:30',
      endTime: '09:45',
      location: 'Giảng đường D1-101',
      lecturer: 'PGS. Lê Hoàng Nam',
    },
    {
      id: 'sch-5',
      subject: 'Giải tích 1 (Bài tập)',
      dayOfWeek: 5,
      startTime: '14:00',
      endTime: '15:45',
      location: 'Phòng B1-108',
      lecturer: 'TS. Nguyễn Văn Minh',
    },
    {
      id: 'sch-6',
      subject: 'Kỹ năng mềm đại học',
      dayOfWeek: todayDay === 2 || todayDay === 3 || todayDay === 4 || todayDay === 5 ? 6 : todayDay,
      startTime: '08:00',
      endTime: '10:30',
      location: 'Hội trường H2',
      lecturer: 'ThS. Vũ Quỳnh Anh',
    },
    {
      id: 'sch-7',
      subject: 'Nhập môn Lập trình (Thực hành)',
      dayOfWeek: nextClassDay === 2 || nextClassDay === 6 ? 7 : nextClassDay,
      startTime: '13:30',
      endTime: '15:30',
      location: 'Phòng Lab A3-105',
      lecturer: 'ThS. Trần Thị Lan',
    },
  ];

  const nowIso = new Date().toISOString();

  const assignments: AssignmentItem[] = [
    {
      id: 'asg-1',
      subject: 'Giải tích 1',
      title: 'Bài tập chương 2: Giới hạn và liên tục',
      description: 'Làm bài 1 đến 12 trang 54 giáo trình, trình bày ra giấy A4 nộp đầu giờ.',
      dueDate: addDaysISO(1),
      dueTime: '07:30',
      completed: false,
      createdAt: nowIso,
    },
    {
      id: 'asg-2',
      subject: 'Nhập môn Lập trình',
      title: 'Lab 03: Vòng lặp và Hàm cơ bản',
      description: 'Hoàn thành 5 bài tập trên hệ thống chấm tự động và đẩy code lên Git.',
      dueDate: addDaysISO(2),
      dueTime: '23:59',
      completed: false,
      createdAt: nowIso,
    },
    {
      id: 'asg-3',
      subject: 'Tiếng Anh học thuật 1',
      title: 'Viết đoạn văn chủ đề Campus Life (250 từ)',
      description: 'Nộp file PDF trên cổng LMS trước buổi học thứ 3.',
      dueDate: addDaysISO(4),
      dueTime: '20:00',
      completed: false,
      createdAt: nowIso,
    },
    {
      id: 'asg-4',
      subject: 'Kinh tế vi mô',
      title: 'Đọc trước chương 3: Cung cầu thị trường',
      description: 'Tóm tắt 3 biểu đồ chính và chuẩn bị ví dụ thực tế.',
      dueDate: addDaysISO(-1),
      dueTime: '18:00',
      completed: true,
      createdAt: nowIso,
    },
  ];

  const tasks: TaskItem[] = [
    {
      id: 'tsk-1',
      title: 'Đăng ký thẻ thư viện và mượn giáo trình Giải tích',
      dueDate: addDaysISO(0),
      dueTime: '16:30',
      priority: 'high',
      note: 'Mang theo thẻ sinh viên tạm thời ở quầy tầng 1.',
      completed: false,
      createdAt: nowIso,
    },
    {
      id: 'tsk-2',
      title: 'Hoàn tất hồ sơ bảo hiểm y tế sinh viên năm nhất',
      dueDate: addDaysISO(2),
      dueTime: '17:00',
      priority: 'high',
      note: 'Nộp tại phòng Công tác Sinh viên (Nhà A1).',
      completed: false,
      createdAt: nowIso,
    },
    {
      id: 'tsk-3',
      title: 'Họp nhóm câu lạc bộ Tin học chuẩn bị Workshop',
      dueDate: addDaysISO(3),
      dueTime: '19:00',
      priority: 'medium',
      note: 'Phòng tự học khu C hoặc qua Google Meet.',
      completed: false,
      createdAt: nowIso,
    },
    {
      id: 'tsk-4',
      title: 'Cài đặt VS Code và môi trường C/C++ trên laptop',
      dueDate: addDaysISO(-1),
      dueTime: '21:00',
      priority: 'medium',
      note: 'Đã cài xong GCC và kiểm tra biên dịch thành công.',
      completed: true,
      createdAt: nowIso,
    },
  ];

  return { schedules, assignments, tasks };
}

function safeParseArray<T>(raw: string | null, fallback: T[]): T[] {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

export function loadPlannerState(): PlannerState {
  if (typeof window === 'undefined') {
    return createInitialSampleData();
  }

  const initialized = window.localStorage.getItem(STORAGE_KEYS.INITIALIZED);

  if (!initialized) {
    const initial = createInitialSampleData();
    savePlannerState(initial);
    return initial;
  }

  return {
    schedules: safeParseArray<ScheduleItem>(
      window.localStorage.getItem(STORAGE_KEYS.SCHEDULES),
      []
    ),
    assignments: safeParseArray<AssignmentItem>(
      window.localStorage.getItem(STORAGE_KEYS.ASSIGNMENTS),
      []
    ),
    tasks: safeParseArray<TaskItem>(
      window.localStorage.getItem(STORAGE_KEYS.TASKS),
      []
    ),
  };
}

export function savePlannerState(state: PlannerState): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
  window.localStorage.setItem(STORAGE_KEYS.SCHEDULES, JSON.stringify(state.schedules));
  window.localStorage.setItem(STORAGE_KEYS.ASSIGNMENTS, JSON.stringify(state.assignments));
  window.localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(state.tasks));
}

export function resetToSampleData(): PlannerState {
  const sample = createInitialSampleData();
  savePlannerState(sample);
  return sample;
}

export function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
