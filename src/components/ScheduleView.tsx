import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, Clock, Edit3, MapPin, Plus, Search, Trash2, User } from 'lucide-react';
import { DayOfWeek, ScheduleItem } from '../types/planner';
import { DAYS_OF_WEEK, getDayLabel, getTodayDayOfWeek } from '../utils/date';
import { ConfirmDialog } from './ConfirmDialog';
import { Modal } from './Modal';

interface ScheduleViewProps {
  schedules: ScheduleItem[];
  onAdd: (item: Omit<ScheduleItem, 'id'>) => void;
  onUpdate: (item: ScheduleItem) => void;
  onDelete: (id: string) => void;
  autoOpenCreate: boolean;
  onAutoOpenHandled: () => void;
}

interface ScheduleFormState {
  subject: string;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
  location: string;
  lecturer: string;
}

const DEFAULT_FORM: ScheduleFormState = {
  subject: '',
  dayOfWeek: 2,
  startTime: '07:30',
  endTime: '09:30',
  location: '',
  lecturer: '',
};

export function ScheduleView({
  schedules,
  onAdd,
  onUpdate,
  onDelete,
  autoOpenCreate,
  onAutoOpenHandled,
}: ScheduleViewProps) {
  const todayDay = getTodayDayOfWeek();
  const [selectedDay, setSelectedDay] = useState<'all' | DayOfWeek>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ScheduleItem | null>(null);
  const [form, setForm] = useState<ScheduleFormState>(DEFAULT_FORM);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<ScheduleItem | null>(null);

  useEffect(() => {
    if (autoOpenCreate) {
      setEditingItem(null);
      setForm({
        ...DEFAULT_FORM,
        dayOfWeek: selectedDay === 'all' ? todayDay : selectedDay,
      });
      setFormError('');
      setModalOpen(true);
      onAutoOpenHandled();
    }
  }, [autoOpenCreate, onAutoOpenHandled, selectedDay, todayDay]);

  const openCreateModal = (day?: DayOfWeek) => {
    setEditingItem(null);
    setForm({
      ...DEFAULT_FORM,
      dayOfWeek: day ?? (selectedDay === 'all' ? todayDay : selectedDay),
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (item: ScheduleItem) => {
    setEditingItem(item);
    setForm({
      subject: item.subject,
      dayOfWeek: item.dayOfWeek,
      startTime: item.startTime,
      endTime: item.endTime,
      location: item.location,
      lecturer: item.lecturer ?? '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = form.subject.trim();
    const location = form.location.trim();
    const lecturer = form.lecturer.trim();

    if (!subject) {
      setFormError('Vui lòng nhập tên môn học.');
      return;
    }
    if (!location) {
      setFormError('Vui lòng nhập địa điểm hoặc phòng học.');
      return;
    }
    if (!form.startTime || !form.endTime) {
      setFormError('Vui lòng chọn thời gian bắt đầu và kết thúc.');
      return;
    }
    if (form.startTime >= form.endTime) {
      setFormError('Giờ kết thúc phải sau giờ bắt đầu.');
      return;
    }

    const payload: Omit<ScheduleItem, 'id'> = {
      subject,
      dayOfWeek: form.dayOfWeek,
      startTime: form.startTime,
      endTime: form.endTime,
      location,
      lecturer: lecturer || undefined,
    };

    if (editingItem) {
      onUpdate({ ...payload, id: editingItem.id });
    } else {
      onAdd(payload);
    }
    setModalOpen(false);
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredSchedules = useMemo(() => {
    return schedules.filter((item) => {
      if (selectedDay !== 'all' && item.dayOfWeek !== selectedDay) return false;
      if (!normalizedQuery) return true;
      return (
        item.subject.toLowerCase().includes(normalizedQuery) ||
        item.location.toLowerCase().includes(normalizedQuery) ||
        (item.lecturer?.toLowerCase().includes(normalizedQuery) ?? false)
      );
    });
  }, [schedules, selectedDay, normalizedQuery]);

  const visibleDays = useMemo(() => {
    if (selectedDay !== 'all') {
      return DAYS_OF_WEEK.filter((d) => d.value === selectedDay);
    }
    return DAYS_OF_WEEK;
  }, [selectedDay]);

  const uniqueSubjectsCount = useMemo(() => {
    return new Set(schedules.map((s) => s.subject.trim().toLowerCase()).filter(Boolean)).size;
  }, [schedules]);

  return (
    <div className="space-y-5">
      {/* Toolbar: Day Filter & Search */}
      <div className="bg-white border border-[#DCE9F8] rounded-xl p-4 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm theo tên môn học, phòng học, giảng viên..."
              className="w-full min-h-[40px] pl-10 pr-3.5 py-2 text-sm bg-[#F8FBFF] border border-[#DCE9F8] rounded-lg text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:border-[#2563EB] focus:bg-white transition-colors"
            />
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-4 text-xs text-[#64748B]">
            <span>
              <strong className="text-[#0F172A] tabular-nums">{uniqueSubjectsCount}</strong> môn học
              <span className="mx-1.5" aria-hidden="true">·</span>
              <strong className="text-[#0F172A] tabular-nums">{schedules.length}</strong> buổi/tuần
            </span>
            <button
              type="button"
              onClick={() => openCreateModal()}
              className="min-h-[40px] px-4 py-2 text-xs font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm lịch học</span>
            </button>
          </div>
        </div>

        {/* Segmented Day Selector */}
        <div
          className="flex items-center gap-1 p-1 bg-[#EFF6FF] rounded-lg overflow-x-auto"
          role="tablist"
          aria-label="Lọc theo thứ trong tuần"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedDay === 'all'}
            onClick={() => setSelectedDay('all')}
            className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              selectedDay === 'all'
                ? 'bg-white text-[#1D4ED8] shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            Cả tuần
          </button>
          {DAYS_OF_WEEK.map((day) => {
            const count = schedules.filter((s) => s.dayOfWeek === day.value).length;
            const isToday = day.value === todayDay;
            const isActive = selectedDay === day.value;
            return (
              <button
                key={day.value}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedDay(day.value)}
                className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-white text-[#1D4ED8] shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <span>{day.label}</span>
                {isToday && <span className="text-[11px] text-[#2563EB]">(Hôm nay)</span>}
                {count > 0 && (
                  <span className="font-mono text-[11px] text-[#64748B] tabular-nums">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Timetable Content */}
      {schedules.length === 0 ? (
        <div className="bg-white border border-[#DCE9F8] rounded-xl p-10 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mx-auto">
            <Calendar className="w-6 h-6" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-[#0F172A]">
            Chưa có lịch học nào trong thời khóa biểu
          </h3>
          <p className="mt-1.5 text-sm text-[#64748B] max-w-md mx-auto">
            Thêm các môn học theo từng thứ trong tuần kèm thời gian và phòng học để dễ dàng theo dõi mỗi ngày.
          </p>
          <button
            type="button"
            onClick={() => openCreateModal()}
            className="mt-5 min-h-[40px] px-4 py-2 text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm lịch học đầu tiên</span>
          </button>
        </div>
      ) : filteredSchedules.length === 0 ? (
        <div className="bg-white border border-[#DCE9F8] rounded-xl p-8 text-center">
          <p className="text-sm font-medium text-[#0F172A]">
            Không tìm thấy buổi học nào phù hợp
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            Thử đổi ngày khác hoặc xóa từ khóa tìm kiếm để xem toàn bộ thời khóa biểu.
          </p>
          <div className="mt-4 flex items-center justify-center gap-2">
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="min-h-[38px] px-3.5 py-2 text-xs font-medium text-[#475569] bg-[#F8FBFF] border border-[#DCE9F8] rounded-lg hover:bg-[#EFF6FF] transition-colors"
              >
                Xóa bộ lọc tìm kiếm
              </button>
            )}
            <button
              type="button"
              onClick={() => openCreateModal(selectedDay === 'all' ? undefined : selectedDay)}
              className="min-h-[38px] px-3.5 py-2 text-xs font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors"
            >
              Thêm lịch cho {selectedDay === 'all' ? 'tuần này' : getDayLabel(selectedDay)}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {visibleDays.map((day) => {
            const dayClasses = filteredSchedules
              .filter((s) => s.dayOfWeek === day.value)
              .sort((a, b) => a.startTime.localeCompare(b.startTime));

            if (selectedDay === 'all' && normalizedQuery && dayClasses.length === 0) {
              return null;
            }

            const isToday = day.value === todayDay;

            return (
              <section
                key={day.value}
                className={`bg-white border rounded-xl overflow-hidden flex flex-col ${
                  isToday ? 'border-[#93C5FD]' : 'border-[#DCE9F8]'
                }`}
              >
                <div
                  className={`px-4 py-3 border-b flex items-center justify-between gap-2 ${
                    isToday
                      ? 'bg-[#EFF6FF] border-[#BFDBFE]'
                      : 'bg-[#F8FBFF] border-[#E6F0FC]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-[#0F172A]">{day.label}</h3>
                    {isToday && (
                      <span className="text-xs font-medium text-[#1D4ED8]">· Hôm nay</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#64748B] tabular-nums">
                      {dayClasses.length} buổi
                    </span>
                    <button
                      type="button"
                      onClick={() => openCreateModal(day.value)}
                      aria-label={`Thêm lịch học cho ${day.label}`}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-[#2563EB] hover:bg-white transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {dayClasses.length === 0 ? (
                  <div className="p-6 text-center flex-1 flex flex-col items-center justify-center">
                    <p className="text-xs text-[#64748B]">Không có lịch học</p>
                    <button
                      type="button"
                      onClick={() => openCreateModal(day.value)}
                      className="mt-2 text-xs font-medium text-[#2563EB] hover:text-[#1D4ED8]"
                    >
                      + Thêm môn học
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-[#EFF6FF]">
                    {dayClasses.map((cls) => (
                      <div
                        key={cls.id}
                        className="p-4 hover:bg-[#F8FBFF] transition-colors flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <h4 className="text-sm font-semibold text-[#0F172A] leading-snug">
                            {cls.subject}
                          </h4>

                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#475569]">
                            <span className="inline-flex items-center gap-1 font-mono text-[#1D4ED8] font-medium tabular-nums">
                              <Clock className="w-3.5 h-3.5" />
                              <span>
                                {cls.startTime} – {cls.endTime}
                              </span>
                            </span>
                            <span aria-hidden="true" className="text-[#CBD5E1]">
                              ·
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-[#64748B]" />
                              <span>{cls.location}</span>
                            </span>
                          </div>

                          {cls.lecturer && (
                            <p className="text-xs text-[#64748B] inline-flex items-center gap-1">
                              <User className="w-3.5 h-3.5" />
                              <span>{cls.lecturer}</span>
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => openEditModal(cls)}
                            aria-label={`Chỉnh sửa ${cls.subject}`}
                            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#64748B] hover:text-[#1D4ED8] hover:bg-[#EFF6FF] transition-colors"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(cls)}
                            aria-label={`Xóa ${cls.subject}`}
                            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#64748B] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* Add / Edit Schedule Modal */}
      <Modal
        open={modalOpen}
        title={editingItem ? 'Chỉnh sửa lịch học' : 'Thêm lịch học mới'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#DC2626]">
              {formError}
            </div>
          )}

          <div>
            <label htmlFor="sch-subject" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Tên môn học <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="sch-subject"
              type="text"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="Ví dụ: Giải tích 1, Nhập môn Lập trình..."
              className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-white border border-[#DCE9F8] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="sch-day" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Thứ trong tuần <span className="text-[#DC2626]">*</span>
              </label>
              <select
                id="sch-day"
                value={form.dayOfWeek}
                onChange={(e) =>
                  setForm({ ...form, dayOfWeek: Number(e.target.value) as DayOfWeek })
                }
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-[#DCE9F8] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
              >
                {DAYS_OF_WEEK.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="sch-start" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Giờ bắt đầu <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="sch-start"
                type="time"
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                className="w-full min-h-[42px] px-3 py-2 text-sm font-mono bg-white border border-[#DCE9F8] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
                required
              />
            </div>

            <div>
              <label htmlFor="sch-end" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Giờ kết thúc <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="sch-end"
                type="time"
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                className="w-full min-h-[42px] px-3 py-2 text-sm font-mono bg-white border border-[#DCE9F8] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="sch-location" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Địa điểm / Phòng học <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="sch-location"
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="Ví dụ: Phòng B1-204, Giảng đường D1..."
              className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-white border border-[#DCE9F8] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
              required
            />
          </div>

          <div>
            <label htmlFor="sch-lecturer" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Giảng viên (tùy chọn)
            </label>
            <input
              id="sch-lecturer"
              type="text"
              value={form.lecturer}
              onChange={(e) => setForm({ ...form, lecturer: e.target.value })}
              placeholder="Ví dụ: TS. Nguyễn Văn Minh"
              className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-white border border-[#DCE9F8] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#EFF6FF]">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="min-h-[40px] px-4 py-2 text-sm font-medium text-[#475569] bg-white border border-[#DCE9F8] rounded-lg hover:bg-[#F8FBFF] transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="min-h-[40px] px-4 py-2 text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors"
            >
              {editingItem ? 'Lưu thay đổi' : 'Thêm vào lịch'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xóa lịch học"
        message={
          deleteTarget
            ? `Bạn có chắc muốn xóa buổi học "${deleteTarget.subject}" vào ${getDayLabel(
                deleteTarget.dayOfWeek
              )} (${deleteTarget.startTime} – ${deleteTarget.endTime}) không?`
            : ''
        }
        confirmLabel="Xóa lịch học"
        onConfirm={() => {
          if (deleteTarget) {
            onDelete(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
