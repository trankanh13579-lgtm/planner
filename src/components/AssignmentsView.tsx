import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Edit3,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { AssignmentItem } from '../types/planner';
import {
  addDaysISO,
  compareDateTimeAsc,
  formatDateVi,
  getDeadlineInfo,
} from '../utils/date';
import { ConfirmDialog } from './ConfirmDialog';
import { Modal } from './Modal';

interface AssignmentsViewProps {
  assignments: AssignmentItem[];
  subjectSuggestions: string[];
  onAdd: (item: Omit<AssignmentItem, 'id' | 'createdAt'>) => void;
  onUpdate: (item: AssignmentItem) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  autoOpenCreate: boolean;
  onAutoOpenHandled: () => void;
}

type AssignmentFilter = 'all' | 'pending' | 'completed' | 'soon';

interface AssignmentFormState {
  subject: string;
  title: string;
  description: string;
  dueDate: string;
  dueTime: string;
  completed: boolean;
}

export function AssignmentsView({
  assignments,
  subjectSuggestions,
  onAdd,
  onUpdate,
  onToggle,
  onDelete,
  autoOpenCreate,
  onAutoOpenHandled,
}: AssignmentsViewProps) {
  const [filter, setFilter] = useState<AssignmentFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AssignmentItem | null>(null);
  const [form, setForm] = useState<AssignmentFormState>({
    subject: '',
    title: '',
    description: '',
    dueDate: addDaysISO(2),
    dueTime: '23:59',
    completed: false,
  });
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<AssignmentItem | null>(null);

  useEffect(() => {
    if (autoOpenCreate) {
      setEditingItem(null);
      setForm({
        subject: subjectSuggestions[0] ?? '',
        title: '',
        description: '',
        dueDate: addDaysISO(2),
        dueTime: '23:59',
        completed: false,
      });
      setFormError('');
      setModalOpen(true);
      onAutoOpenHandled();
    }
  }, [autoOpenCreate, onAutoOpenHandled, subjectSuggestions]);

  const openCreateModal = () => {
    setEditingItem(null);
    setForm({
      subject: '',
      title: '',
      description: '',
      dueDate: addDaysISO(2),
      dueTime: '23:59',
      completed: false,
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (item: AssignmentItem) => {
    setEditingItem(item);
    setForm({
      subject: item.subject,
      title: item.title,
      description: item.description ?? '',
      dueDate: item.dueDate,
      dueTime: item.dueTime ?? '23:59',
      completed: item.completed,
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = form.subject.trim();
    const title = form.title.trim();
    const description = form.description.trim();

    if (!subject) {
      setFormError('Vui lòng nhập tên môn học.');
      return;
    }
    if (!title) {
      setFormError('Vui lòng nhập nội dung bài tập.');
      return;
    }
    if (!form.dueDate) {
      setFormError('Vui lòng chọn hạn nộp.');
      return;
    }

    if (editingItem) {
      onUpdate({
        ...editingItem,
        subject,
        title,
        description: description || undefined,
        dueDate: form.dueDate,
        dueTime: form.dueTime || undefined,
        completed: form.completed,
      });
    } else {
      onAdd({
        subject,
        title,
        description: description || undefined,
        dueDate: form.dueDate,
        dueTime: form.dueTime || undefined,
        completed: false,
      });
    }
    setModalOpen(false);
  };

  const counts = useMemo(() => {
    const pending = assignments.filter((a) => !a.completed).length;
    const completed = assignments.filter((a) => a.completed).length;
    const soon = assignments.filter(
      (a) => !a.completed && getDeadlineInfo(a.dueDate, a.dueTime, false).isDueSoon
    ).length;
    return { total: assignments.length, pending, completed, soon };
  }, [assignments]);

  const filteredAssignments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return assignments
      .filter((item) => {
        if (filter === 'pending' && item.completed) return false;
        if (filter === 'completed' && !item.completed) return false;
        if (filter === 'soon') {
          if (item.completed) return false;
          if (!getDeadlineInfo(item.dueDate, item.dueTime, false).isDueSoon) return false;
        }
        if (!query) return true;
        return (
          item.subject.toLowerCase().includes(query) ||
          item.title.toLowerCase().includes(query) ||
          (item.description?.toLowerCase().includes(query) ?? false)
        );
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) {
          return a.completed ? 1 : -1;
        }
        return compareDateTimeAsc(a.dueDate, a.dueTime, b.dueDate, b.dueTime);
      });
  }, [assignments, filter, searchQuery]);

  const filterTabs: { key: AssignmentFilter; label: string; count: number }[] = [
    { key: 'all', label: 'Tất cả', count: counts.total },
    { key: 'pending', label: 'Chưa hoàn thành', count: counts.pending },
    { key: 'soon', label: 'Sắp đến hạn', count: counts.soon },
    { key: 'completed', label: 'Đã hoàn thành', count: counts.completed },
  ];

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white border border-[#DCE9F8] rounded-xl p-4 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm theo môn học hoặc nội dung bài tập..."
              className="w-full min-h-[40px] pl-10 pr-3.5 py-2 text-sm bg-[#F8FBFF] border border-[#DCE9F8] rounded-lg text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:border-[#2563EB] focus:bg-white transition-colors"
            />
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-4 text-xs text-[#64748B]">
            <span>
              Chưa xong:{' '}
              <strong className="text-[#0F172A] tabular-nums">{counts.pending}</strong>
              <span className="mx-1.5" aria-hidden="true">·</span>
              Đã xong:{' '}
              <strong className="text-[#16A34A] tabular-nums">{counts.completed}</strong>
            </span>
            <button
              type="button"
              onClick={openCreateModal}
              className="min-h-[40px] px-4 py-2 text-xs font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm bài tập</span>
            </button>
          </div>
        </div>

        {/* Filter Tabs */}
        <div
          className="flex items-center gap-1 p-1 bg-[#EFF6FF] rounded-lg overflow-x-auto"
          role="tablist"
          aria-label="Lọc bài tập theo trạng thái"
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

      {/* Assignments List */}
      {assignments.length === 0 ? (
        <div className="bg-white border border-[#DCE9F8] rounded-xl p-10 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mx-auto">
            <BookOpen className="w-6 h-6" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-[#0F172A]">
            Chưa có bài tập nào được ghi lại
          </h3>
          <p className="mt-1.5 text-sm text-[#64748B] max-w-md mx-auto">
            Thêm bài tập của từng môn học cùng hạn nộp để theo dõi và đánh dấu hoàn thành đúng hạn.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="mt-5 min-h-[40px] px-4 py-2 text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm bài tập đầu tiên</span>
          </button>
        </div>
      ) : filteredAssignments.length === 0 ? (
        <div className="bg-white border border-[#DCE9F8] rounded-xl p-8 text-center">
          <p className="text-sm font-medium text-[#0F172A]">
            Không có bài tập nào trong mục này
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
            Hiển thị tất cả bài tập
          </button>
        </div>
      ) : (
        <div className="bg-white border border-[#DCE9F8] rounded-xl overflow-hidden divide-y divide-[#EFF6FF]">
          {filteredAssignments.map((item) => {
            const deadline = getDeadlineInfo(item.dueDate, item.dueTime, item.completed);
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
                    <span className="font-semibold text-[#1D4ED8]">{item.subject}</span>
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

                  {item.description && (
                    <p
                      className={`mt-1 text-xs leading-relaxed ${
                        item.completed ? 'text-[#94A3B8]' : 'text-[#475569]'
                      }`}
                    >
                      {item.description}
                    </p>
                  )}

                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#64748B]">
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                      <Calendar className="w-3.5 h-3.5 text-[#3B82F6]" />
                      <span>
                        Hạn nộp: {formatDateVi(item.dueDate)}
                        {item.dueTime ? ` lúc ${item.dueTime}` : ''}
                      </span>
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    aria-label={`Chỉnh sửa bài tập: ${item.title}`}
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-[#64748B] hover:text-[#1D4ED8] hover:bg-[#EFF6FF] transition-colors"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    aria-label={`Xóa bài tập: ${item.title}`}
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
        title={editingItem ? 'Chỉnh sửa bài tập' : 'Thêm bài tập mới'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#DC2626]">
              {formError}
            </div>
          )}

          <div>
            <label htmlFor="asg-subject" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Tên môn học <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="asg-subject"
              type="text"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="Nhập tên môn học..."
              className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-white border border-[#DCE9F8] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
              required
            />
            {subjectSuggestions.length > 0 && (
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-[#64748B]">Chọn nhanh:</span>
                {subjectSuggestions.slice(0, 6).map((subj) => (
                  <button
                    key={subj}
                    type="button"
                    onClick={() => setForm({ ...form, subject: subj })}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                      form.subject === subj
                        ? 'bg-[#EFF6FF] border-[#93C5FD] text-[#1D4ED8]'
                        : 'bg-[#F8FBFF] border-[#DCE9F8] text-[#475569] hover:bg-[#EFF6FF]'
                    }`}
                  >
                    {subj}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <label htmlFor="asg-title" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Nội dung bài tập <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="asg-title"
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Ví dụ: Làm bài tập chương 2, Lab 03..."
              className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-white border border-[#DCE9F8] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
              required
            />
          </div>

          <div>
            <label htmlFor="asg-desc" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Ghi chú chi tiết (tùy chọn)
            </label>
            <textarea
              id="asg-desc"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Yêu cầu nộp bài, trang sách hoặc link LMS..."
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCE9F8] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#2563EB] resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="asg-date" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Hạn nộp (Ngày) <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="asg-date"
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="w-full min-h-[42px] px-3 py-2 text-sm font-mono bg-white border border-[#DCE9F8] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
                required
              />
            </div>

            <div>
              <label htmlFor="asg-time" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Giờ nộp (tùy chọn)
              </label>
              <input
                id="asg-time"
                type="time"
                value={form.dueTime}
                onChange={(e) => setForm({ ...form, dueTime: e.target.value })}
                className="w-full min-h-[42px] px-3 py-2 text-sm font-mono bg-white border border-[#DCE9F8] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          {editingItem && (
            <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.completed}
                onChange={(e) => setForm({ ...form, completed: e.target.checked })}
                className="w-4 h-4 rounded border-[#93C5FD] text-[#2563EB] focus:ring-[#2563EB]"
              />
              <span className="text-sm text-[#0F172A]">Đã hoàn thành bài tập này</span>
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
              {editingItem ? 'Lưu thay đổi' : 'Thêm bài tập'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xóa bài tập"
        message={
          deleteTarget
            ? `Bạn có chắc muốn xóa bài tập "${deleteTarget.title}" của môn ${deleteTarget.subject}?`
            : ''
        }
        confirmLabel="Xóa bài tập"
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
