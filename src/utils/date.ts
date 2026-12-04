import { DayOfWeek } from '../types/planner';

export const DAYS_OF_WEEK: { value: DayOfWeek; label: string; shortLabel: string }[] = [
  { value: 2, label: 'Thứ 2', shortLabel: 'T2' },
  { value: 3, label: 'Thứ 3', shortLabel: 'T3' },
  { value: 4, label: 'Thứ 4', shortLabel: 'T4' },
  { value: 5, label: 'Thứ 5', shortLabel: 'T5' },
  { value: 6, label: 'Thứ 6', shortLabel: 'T6' },
  { value: 7, label: 'Thứ 7', shortLabel: 'T7' },
  { value: 8, label: 'Chủ nhật', shortLabel: 'CN' },
];

export function getDayLabel(day: DayOfWeek): string {
  return DAYS_OF_WEEK.find((d) => d.value === day)?.label ?? 'Thứ 2';
}

export function getTodayDayOfWeek(): DayOfWeek {
  const jsDay = new Date().getDay(); // 0 = Sun, 1 = Mon, ... 6 = Sat
  if (jsDay === 0) return 8;
  return (jsDay + 1) as DayOfWeek;
}

export function formatLocalISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayISO(): string {
  return formatLocalISO(new Date());
}

export function addDaysISO(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return formatLocalISO(d);
}

export function formatDateVi(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function formatTodayHeaderVi(): string {
  const now = new Date();
  const dayLabel = getDayLabel(getTodayDayOfWeek());
  const d = String(now.getDate()).padStart(2, '0');
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const y = now.getFullYear();
  return `${dayLabel}, ${d}/${m}/${y}`;
}

export function getDayDiffFromToday(isoDate: string): number {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return 999;
  const target = new Date(y, m - 1, d);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export interface DeadlineBadgeInfo {
  code: 'completed' | 'overdue' | 'today' | 'tomorrow' | 'soon' | 'upcoming';
  label: string;
  tone: 'success' | 'danger' | 'warning' | 'neutral';
  isDueSoon: boolean;
}

export function getDeadlineInfo(
  dueDate: string,
  dueTime?: string,
  completed?: boolean
): DeadlineBadgeInfo {
  if (completed) {
    return {
      code: 'completed',
      label: 'Đã hoàn thành',
      tone: 'success',
      isDueSoon: false,
    };
  }

  const diffDays = getDayDiffFromToday(dueDate);

  if (diffDays < 0) {
    return {
      code: 'overdue',
      label: `Quá hạn ${Math.abs(diffDays)} ngày`,
      tone: 'danger',
      isDueSoon: true,
    };
  }

  if (diffDays === 0) {
    if (dueTime) {
      const [hh, mm] = dueTime.split(':').map(Number);
      const now = new Date();
      if (!Number.isNaN(hh) && !Number.isNaN(mm)) {
        const dueDateTime = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate(),
          hh,
          mm
        );
        if (dueDateTime.getTime() < now.getTime()) {
          return {
            code: 'overdue',
            label: 'Quá hạn hôm nay',
            tone: 'danger',
            isDueSoon: true,
          };
        }
      }
    }
    return {
      code: 'today',
      label: 'Hạn hôm nay',
      tone: 'warning',
      isDueSoon: true,
    };
  }

  if (diffDays === 1) {
    return {
      code: 'tomorrow',
      label: 'Hạn ngày mai',
      tone: 'warning',
      isDueSoon: true,
    };
  }

  if (diffDays <= 5) {
    return {
      code: 'soon',
      label: `Còn ${diffDays} ngày`,
      tone: 'warning',
      isDueSoon: true,
    };
  }

  return {
    code: 'upcoming',
    label: `Còn ${diffDays} ngày`,
    tone: 'neutral',
    isDueSoon: false,
  };
}

export function compareDateTimeAsc(
  aDate: string,
  aTime: string | undefined,
  bDate: string,
  bTime: string | undefined
): number {
  const aKey = `${aDate}T${aTime || '23:59'}`;
  const bKey = `${bDate}T${bTime || '23:59'}`;
  return aKey.localeCompare(bKey);
}
