import { useState, type FormEvent } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import type { Column as ColumnType, Label, Task } from '../types';
import { useBoardStore } from '../store/useBoardStore';
import { TaskCard } from './TaskCard';

interface ColumnProps {
  column: ColumnType;
  tasks: Task[];
  labels: Record<string, Label>;
  onSelectTask: (taskId: string) => void;
}

export function Column({ column, tasks, labels, onSelectTask }: ColumnProps) {
  const addTask = useBoardStore((s) => s.addTask);
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState('');

  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: {
      type: 'Column',
      column,
    },
  });

  const isOverWip =
    column.wipLimit !== undefined && tasks.length > column.wipLimit;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTask(column.id, title);
    setTitle('');
    setIsAdding(false);
  };

  return (
    <section
      ref={setNodeRef}
      className={`flex w-72 shrink-0 flex-col rounded-xl border p-3 transition-colors ${
        isOver ? 'border-primary/50 bg-primary/5' : 'bg-muted/40'
      }`}
    >
      {/* Column header */}
      <header className="mb-3 flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold tracking-tight">{column.title}</h3>
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-medium ${
              isOverWip
                ? 'bg-rose-100 text-rose-700'
                : 'bg-background text-muted-foreground'
            }`}
          >
            {tasks.length}
            {column.wipLimit ? ` / ${column.wipLimit}` : ''}
          </span>
        </div>
      </header>

      {/* Cards list */}
      <SortableContext
        items={column.taskIds}
        strategy={verticalListSortingStrategy}
      >
        <div className="flex min-h-16 flex-1 flex-col gap-2.5 overflow-y-auto">
          {tasks.length === 0 ? (
            <div className="rounded-lg border border-dashed p-4 text-center text-xs text-muted-foreground">
              Drop a task here
            </div>
          ) : (
            tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                labels={labels}
                onSelect={onSelectTask}
              />
            ))
          )}
        </div>
      </SortableContext>

      {/* Quick add task */}
      <div className="mt-3">
        {isAdding ? (
          <form onSubmit={handleSubmit} className="space-y-2">
            <input
              autoFocus
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Task title..."
              className="w-full rounded-md border bg-background px-2.5 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="rounded-md bg-primary px-3 py-1 text-xs font-medium text-primary-foreground hover:opacity-90"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsAdding(false);
                  setTitle('');
                }}
                className="rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-muted"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setIsAdding(true)}
            className="flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
          >
            <Plus className="h-3.5 w-3.5" />
            Add task
          </button>
        )}
      </div>
    </section>
  );
}