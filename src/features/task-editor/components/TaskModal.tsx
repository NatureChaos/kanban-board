import { useEffect, useState, type FormEvent } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Plus, Trash2, X } from 'lucide-react';
import type { Label, Priority, Subtask, Task } from '@/features/board/types';
import { useBoardStore } from '@/features/board/store/useBoardStore';
import { taskEditorSchema, type TaskEditorValues } from '../schema';

interface TaskModalProps {
  task: Task | null;
  labels: Record<string, Label>;
  onClose: () => void;
}

const PRIORITIES: Priority[] = ['low', 'medium', 'high', 'urgent'];

export function TaskModal({ task, labels, onClose }: TaskModalProps) {
  const updateTask = useBoardStore((s) => s.updateTask);
  const deleteTask = useBoardStore((s) => s.deleteTask);

  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [newSubtask, setNewSubtask] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<TaskEditorValues>({
    resolver: zodResolver(taskEditorSchema),
    defaultValues: {
      title: '',
      description: '',
      priority: 'medium',
      dueDate: '',
      labelIds: [],
    },
  });

  // Load selected task into the form whenever the modal opens
  useEffect(() => {
    if (!task) return;
    reset({
      title: task.title,
      description: task.description ?? '',
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
      labelIds: task.labelIds,
    });
    setSubtasks(task.subtasks);
    setNewSubtask('');
  }, [task, reset]);

  if (!task) return null;

  const selectedLabelIds = watch('labelIds');

  const toggleLabel = (labelId: string) => {
    const next = selectedLabelIds.includes(labelId)
      ? selectedLabelIds.filter((id) => id !== labelId)
      : [...selectedLabelIds, labelId];
    setValue('labelIds', next, { shouldDirty: true });
  };

  const handleAddSubtask = (e: FormEvent) => {
    e.preventDefault();
    if (!newSubtask.trim()) return;
    setSubtasks((prev) => [
      ...prev,
      {
        id: `st-${crypto.randomUUID().slice(0, 8)}`,
        title: newSubtask.trim(),
        completed: false,
      },
    ]);
    setNewSubtask('');
  };

  const toggleSubtaskItem = (id: string) => {
    setSubtasks((prev) =>
      prev.map((st) => (st.id === id ? { ...st, completed: !st.completed } : st))
    );
  };

  const removeSubtaskItem = (id: string) => {
    setSubtasks((prev) => prev.filter((st) => st.id !== id));
  };

  const onSubmit = (values: TaskEditorValues) => {
    updateTask(task.id, {
      title: values.title,
      description: values.description || undefined,
      priority: values.priority,
      dueDate: values.dueDate ? new Date(values.dueDate).toISOString() : undefined,
      labelIds: values.labelIds,
      subtasks,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      <div
        className="flex max-h-[90vh] w-full max-w-lg flex-col rounded-xl border bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b px-5 py-4">
          <h2 id="task-modal-title" className="text-base font-semibold">
            Edit Task
          </h2>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-1 flex-col overflow-y-auto"
        >
          <div className="space-y-4 p-5">
            {/* Title */}
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Title
              </label>
              <input
                {...register('title')}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
              />
              {errors.title && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.title.message}
                </p>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Description
              </label>
              <textarea
                {...register('description')}
                rows={3}
                placeholder="Add details, links, or acceptance criteria..."
                className="w-full resize-none rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
              />
              {errors.description && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.description.message}
                </p>
              )}
            </div>

            {/* Priority & Due Date */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">
                  Priority
                </label>
                <select
                  {...register('priority')}
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm capitalize outline-none focus:ring-2 focus:ring-ring"
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">
                  Due Date
                </label>
                <input
                  type="date"
                  {...register('dueDate')}
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </div>

            {/* Labels */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Labels
              </label>
              <div className="flex flex-wrap gap-1.5">
                {Object.values(labels).map((label) => {
                  const active = selectedLabelIds.includes(label.id);
                  return (
                    <button
                      type="button"
                      key={label.id}
                      onClick={() => toggleLabel(label.id)}
                      className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                        active
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'bg-background text-muted-foreground hover:bg-muted'
                      }`}
                    >
                      {active && <Check className="h-3 w-3" />}
                      {label.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Subtasks Checklist */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Subtasks ({subtasks.filter((s) => s.completed).length}/{subtasks.length})
              </label>
              <div className="space-y-1.5">
                {subtasks.map((st) => (
                  <div
                    key={st.id}
                    className="flex items-center justify-between gap-2 rounded-md border bg-background px-2.5 py-1.5"
                  >
                    <label className="flex flex-1 cursor-pointer items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={st.completed}
                        onChange={() => toggleSubtaskItem(st.id)}
                        className="rounded border-muted-foreground"
                      />
                      <span
                        className={
                          st.completed
                            ? 'text-muted-foreground line-through'
                            : ''
                        }
                      >
                        {st.title}
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() => removeSubtaskItem(st.id)}
                      aria-label={`Remove ${st.title}`}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="mt-2 flex gap-2">
                <input
                  type="text"
                  value={newSubtask}
                  onChange={(e) => setNewSubtask(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAddSubtask(e);
                  }}
                  placeholder="Add a subtask..."
                  className="flex-1 rounded-md border bg-background px-2.5 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring"
                />
                <button
                  type="button"
                  onClick={handleAddSubtask}
                  className="flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium hover:bg-muted"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between border-t px-5 py-3">
            <button
              type="button"
              onClick={() => {
                deleteTask(task.id);
                onClose();
              }}
              className="rounded-md px-3 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10"
            >
              Delete task
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-md bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90"
              >
                Save changes
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}