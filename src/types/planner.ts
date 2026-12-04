export type DayOfWeek = 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type NavTab = 'overview' | 'schedule' | 'assignments' | 'tasks';

export type TaskPriority = 'low' | 'medium' | 'high';

export interface ScheduleItem {
  id: string;
  subject: string;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
  location: string;
  lecturer?: string;
}

export interface AssignmentItem {
  id: string;
  subject: string;
  title: string;
  description?: string;
  dueDate: string;
  dueTime?: string;
  completed: boolean;
  createdAt: string;
}

export interface TaskItem {
  id: string;
  title: string;
  dueDate: string;
  dueTime?: string;
  priority: TaskPriority;
  note?: string;
  completed: boolean;
  createdAt: string;
}

export interface PlannerState {
  schedules: ScheduleItem[];
  assignments: AssignmentItem[];
  tasks: TaskItem[];
}
