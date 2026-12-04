import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Edit3,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { TaskItem, TaskPriority } from '../types/planner';
import {
  addDaysISO,
  compareDateTimeAsc,
  formatDateVi,
  getDeadlineInfo,
} from '../utils/date';
import { ConfirmDialog } from './ConfirmDialog';
import { Modal } from './Modal';

interface TasksViewProps {
  tasks: TaskItem[];
  onAdd: (item: Omit<TaskItem, 'id' | 'createdAt'>) => void;
  onUpdate: (item: TaskItem) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  autoOpenCreate: boolean;
  onAutoOpenHandled: () => void;
}

type TaskFilter = 'all' | 'soon' | 'pending' | 'completed';

interface TaskFormState {
  title: string;
  dueDate: string;
  dueTime: string;
  priority: TaskPriority;
  note: string;
  completed: boolean;
}

const PRIORITY_LABELS: Record<TaskPriority, { label: string; className: string }> = {
  high: { label: 'Ưu tiên cao', className: 'text-[#DC2626]' },
  medium: { label: 'Ưu tiên vừa', className: 'text-[#1D4ED8]' },
  low: { label: 'Ưu tiên thấp', className: 'text-[#64748B]' },
};

export function TasksView({
  tasks,
  onAdd,
  onUpdate,
  onToggle,
  onDelete,
  autoOpenCreate,
  onAutoOpenHandled,
}: TasksViewProps) {
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<TaskItem | null>(null);
  const [form, setForm] = useState<TaskFormState>({
    title: '',
    dueDate: addDaysISO(1),
    dueTime: '17:00',
    priority: 'medium',
    note: '',
    completed: false,
  });
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<TaskItem | null>(null);

  useEffect(() => {
    if (autoOpenCreate) {
      setEditingItem(null);
      setForm({
        title: '',
        dueDate: addDaysISO(1),
        dueTime: '17:00',
        priority: 'medium',
        note: '',
        completed: false,
      });
      setFormError('');
      setModalOpen(true);
      onAutoOpenHandled();
    }
  }, [autoOpenCreate, onAutoOpenHandled]);

  const openCreateModal = () => {
    setEditingItem(null);
    setForm({
      title: '',
      dueDate: addDaysISO(1),
      dueTime: '17:00',
      priority: 'medium',
      note: '',
      completed: false,
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (item: TaskItem) => {
    setEditingItem(item);
    setForm({
      title: item.title,
      dueDate: item.dueDate,
      dueTime: item.dueTime ?? '',
      priority: item.priority,
      note: item.note ?? '',
      completed: item.completed,
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const title = form.title.trim();
    const note = form.note.trim();

    if (!title) {
      setFormError('Vui lòng nhập tên công việc.');
      return;
    }
    if (!form.dueDate) {
      setFormError('Vui lòng chọn ngày đến hạn.');
      return;
    }

    if (editingItem) {
      onUpdate({
        ...editingItem,
        title,
        dueDate: form.dueDate,
        dueTime: form.dueTime || undefined,
        priority: form.priority,
        note: note || undefined,
        completed: form.completed,
      });
    } else {
      onAdd({
        title,
        dueDate: form.dueDate,
        dueTime: form.dueTime || undefined,
        priority: form.priority,
        note: note || undefined,
        completed: false,
      });
    }
    setModalOpen(false);
  };

  const counts = useMemo(() => {
    const pending = tasks.filter((t) => !t.completed).length;
    const completed = tasks.filter((t) => t.completed).length;
    const soon = tasks.filter(
      (t) => !t.completed && getDeadlineInfo(t.dueDate, t.dueTime, false).isDueSoon
    ).length;
    return { total: tasks.length, pending, completed, soon };
  }, [tasks]);

  const upcomingHighlight = useMemo(() => {
    return tasks
      .filter((t) => !t.completed && getDeadlineInfo(t.dueDate, t.dueTime, false).isDueSoon)
      .sort((a, b) => compareDateTimeAsc(a.dueDate, a.dueTime, b.dueDate, b.dueTime));
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return tasks
      .filter((item) => {
        if (filter === 'pending' && item.completed) return false;
        if (filter === 'completed' && !item.completed) return false;
        if (filter === 'soon') {
          if (item.completed) return false;
          if (!getDeadlineInfo(item.dueDate, item.dueTime, false).isDueSoon) return false;
        }
        if (!query) return true;
        return (
          item.title.toLowerCase().includes(query) ||
          (item.note?.toLowerCase().includes(query) ?? false)
        );
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) {
          return a.completed ? 1 : -1;
        }
        return compareDateTimeAsc(a.dueDate, a.dueTime, b.dueDate, b.dueTime);
      });
  }, [tasks, filter, searchQuery]);

  const filterTabs: { key: TaskFilter; label: string; count: number }[] = [
    { key: 'all', label: 'Tất cả', count: counts.total },
    { key: 'soon', label: 'Sắp đến hạn', count: counts.soon },
    { key: 'pending', label: 'Chưa hoàn thành', count: counts.pending },
    { key: 'completed', label: 'Đã hoàn thành', count: counts.completed },
  ];

  const completionPct =
    counts.total > 0 ? Math.round((counts.completed / counts.total) * 100) : 0;

  return (
    <div className="space-y-5">
      {/* Upcoming Tasks Summary Banner (when any upcoming tasks exist) */}
      {upcomingHighlight.length > 0 && (
        <section className="bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-white border border-[#BFDBFE] text-[#D97706] flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#0F172A]">
                Có <span className="tabular-nums">{upcomingHighlight.length}</span> công việc sắp đến hạn
              </h3>
              <p className="text-xs text-[#475569] mt-0.5">
                Gần nhất: <strong className="text-[#0F172A]">{upcomingHighlight[0].title}</strong>{' '}
                ({getDeadlineInfo(upcomingHighlight[0].dueDate, upcomingHighlight[0].dueTime, false).label})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setFilter(filter === 'soon' ? 'all' : 'soon')}
            className="min-h-[36px] px-3.5 py-1.5 text-xs font-medium text-[#1D4ED8] bg-white border border-[#BFDBFE] hover:bg-[#F8FBFF] rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
          >
            {filter === 'soon' ? 'Xem tất cả công việc' : 'Lọc việc sắp đến hạn'}
          </button>
        </section>
      )}

      {/* Toolbar */}
      <div className="bg-white border border-[#DCE9F8] rounded-xl p-4 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm công việc cá nhân hoặc ghi chú..."
              className="w-full min-h-[40px] pl-10 pr-3.5 py-2 text-sm bg-[#F8FBFF] border border-[#DCE9F8] rounded-lg text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:border-[#2563EB] focus:bg-white transition-colors"
            />
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-4 text-xs text-[#64748B]">
            <span>
              Tiến độ:{' '}
              <strong className="text-[#0F172A] tabular-nums">
                {counts.completed}/{counts.total}
              </strong>{' '}
              (<span className="tabular-nums">{completionPct}%</span>)
            </span>
            <button
              type="button"
              onClick={openCreateModal}
              className="min-h-[40px] px-4 py-2 text-xs font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm công việc</span>
            </button>
          </div>
        </div>

        {/* Filter Tabs */}
        <div
          className="flex items-center gap-1 p-1 bg-[#EFF6FF] rounded-lg overflow-x-auto"
          role="tablist"
          aria-label="Lọc công việc cá nhân"
        >
          {filterTabs.map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.key)}
                className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                  active
                    ? 'bg-white text-[#1D4ED8] shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <span>{tab.label}</span>
                <span className="font-mono text-[11px] text-[#64748B] tabular-nums">
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tasks List */}
      {tasks.length === 0 ? (
        <div className="bg-white border border-[#DCE9F8] rounded-xl p-10 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mx-auto">
            <ClipboardList className="w-6 h-6" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-[#0F172A]">
            Chưa có công việc cá nhân nào
          </h3>
          <p className="mt-1.5 text-sm text-[#64748B] max-w-md mx-auto">
            Tạo danh sách các việc cần làm ở trường như đăng ký tín chỉ, làm thẻ thư viện, họp câu lạc bộ để không bỏ sót việc quan trọng.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="mt-5 min-h-[40px] px-4 py-2 text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Tạo công việc đầu tiên</span>
          </button>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="bg-white border border-[#DCE9F8] rounded-xl p-8 text-center">
          <p className="text-sm font-medium text-[#0F172A]">
            Không có công việc nào phù hợp bộ lọc
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            Thử chuyển sang tab &quot;Tất cả&quot; hoặc xóa từ khóa tìm kiếm.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setSearchQuery('');
            }}
            className="mt-4 min-h-[38px] px-4 py-2 text-xs font-medium text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-lg transition-colors"
          >
            Xem tất cả công việc
          </button>
        </div>
      ) : (
        <div className="bg-white border border-[#DCE9F8] rounded-xl overflow-hidden divide-y divide-[#EFF6FF]">
          {filteredTasks.map((item) => {
            const deadline = getDeadlineInfo(item.dueDate, item.dueTime, item.completed);
            const priorityMeta = PRIORITY_LABELS[item.priority];
            const toneClass =
              deadline.tone === 'success'
                ? 'text-[#16A34A]'
                : deadline.tone === 'danger'
                ? 'text-[#DC2626]'
                : deadline.tone === 'warning'
                ? 'text-[#D97706]'
                : 'text-[#64748B]';

            return (
              <div
                key={item.id}
                className={`p-4 sm:px-5 sm:py-4 flex items-start gap-3.5 transition-colors ${
                  item.completed ? 'bg-[#F8FBFF]/60' : 'hover:bg-[#F8FBFF]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onToggle(item.id)}
                  aria-label={
                    item.completed
                      ? `Đánh dấu chưa hoàn thành: ${item.title}`
                      : `Đánh dấu đã hoàn thành: ${item.title}`
                  }
                  className={`mt-0.5 w-6 h-6 rounded-md border flex items-center justify-center shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                    item.completed
                      ? 'bg-[#2563EB] border-[#2563EB] text-white'
                      : 'bg-white border-[#93C5FD] hover:border-[#2563EB]'
                  }`}
                >
                  {item.completed && <Check className="w-4 h-4" />}
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                    <span className={`font-medium ${priorityMeta.className}`}>
                      {priorityMeta.label}
                    </span>
                    <span aria-hidden="true" className="text-[#CBD5E1]">
                      ·
                    </span>
                    <span className={`inline-flex items-center gap-1 font-medium ${toneClass}`}>
                      {deadline.tone === 'success' ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : deadline.tone === 'danger' ? (
                        <AlertCircle className="w-3.5 h-3.5" />
                      ) : (
                        <Clock className="w-3.5 h-3.5" />
                      )}
                      <span>{deadline.label}</span>
                    </span>
                  </div>

                  <h3
                    className={`mt-1 text-sm sm:text-[15px] font-semibold leading-snug ${
                      item.completed ? 'line-through text-[#64748B]' : 'text-[#0F172A]'
                    }`}
                  >
                    {item.title}
                  </h3>

                  {item.note && (
                    <p
                      className={`mt-1 text-xs leading-relaxed ${
                        item.completed ? 'text-[#94A3B8]' : 'text-[#475569]'
                      }`}
                    >
                      {item.note}
                    </p>
                  )}

                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#64748B]">
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                      <Calendar className="w-3.5 h-3.5 text-[#3B82F6]" />
                      <span>
                        Hạn: {formatDateVi(item.dueDate)}
                        {item.dueTime ? ` lúc ${item.dueTime}` : ''}
                      </span>
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    aria-label={`Chỉnh sửa công việc: ${item.title}`}
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-[#64748B] hover:text-[#1D4ED8] hover:bg-[#EFF6FF] transition-colors"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    aria-label={`Xóa công việc: ${item.title}`}
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-[#64748B] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        open={modalOpen}
        title={editingItem ? 'Chỉnh sửa công việc' : 'Thêm công việc cá nhân'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#DC2626]">
              {formError}
            </div>
          )}

          <div>
            <label htmlFor="tsk-title" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Tên công việc <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="tsk-title"
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Ví dụ: Đăng ký thẻ thư viện, Nộp hồ sơ sinh viên..."
              className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-white border border-[#DCE9F8] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="tsk-date" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Ngày đến hạn <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="tsk-date"
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="w-full min-h-[42px] px-3 py-2 text-sm font-mono bg-white border border-[#DCE9F8] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
                required
              />
            </div>

            <div>
              <label htmlFor="tsk-time" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Giờ (tùy chọn)
              </label>
              <input
                id="tsk-time"
                type="time"
                value={form.dueTime}
                onChange={(e) => setForm({ ...form, dueTime: e.target.value })}
                className="w-full min-h-[42px] px-3 py-2 text-sm font-mono bg-white border border-[#DCE9F8] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label htmlFor="tsk-priority" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Mức ưu tiên
              </label>
              <select
                id="tsk-priority"
                value={form.priority}
                onChange={(e) =>
                  setForm({ ...form, priority: e.target.value as TaskPriority })
                }
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-[#DCE9F8] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
              >
                <option value="high">Cao</option>
                <option value="medium">Trung bình</option>
                <option value="low">Thấp</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="tsk-note" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Ghi chú (tùy chọn)
            </label>
            <textarea
              id="tsk-note"
              rows={3}
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
              placeholder="Địa điểm thực hiện, giấy tờ cần mang theo..."
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCE9F8] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#2563EB] resize-none"
            />
          </div>

          {editingItem && (
            <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.completed}
                onChange={(e) => setForm({ ...form, completed: e.target.checked })}
                className="w-4 h-4 rounded border-[#93C5FD] text-[#2563EB] focus:ring-[#2563EB]"
              />
              <span className="text-sm text-[#0F172A]">Đã hoàn thành công việc này</span>
            </label>
          )}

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
              {editingItem ? 'Lưu thay đổi' : 'Thêm công việc'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xóa công việc"
        message={
          deleteTarget
            ? `Bạn có chắc muốn xóa công việc "${deleteTarget.title}" khỏi danh sách?`
            : ''
        }
        confirmLabel="Xóa công việc"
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
