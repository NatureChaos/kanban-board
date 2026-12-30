import { useEffect, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { Moon, RotateCcw, Sun } from 'lucide-react';
import { FilterBar } from '../../filters/components/FilterBar';
import { useFilterStore } from '@/features/filters/useFilterStore';
import { TaskModal } from '@/features/task-editor/components/TaskModal';
import { useBoardStore } from '../store/useBoardStore';
import { Column } from './Column';
import { TaskCard } from './TaskCard';

export function BoardView() {
  const activeBoardId = useBoardStore((s) => s.activeBoardId);
  const boards = useBoardStore((s) => s.boards);
  const columns = useBoardStore((s) => s.columns);
  const tasks = useBoardStore((s) => s.tasks);
  const moveTask = useBoardStore((s) => s.moveTask);
  const resetBoard = useBoardStore((s) => s.resetBoard);

  const searchQuery = useFilterStore((s) => s.searchQuery);
  const selectedPriority = useFilterStore((s) => s.selectedPriority);
  const selectedLabelId = useFilterStore((s) => s.selectedLabelId);

  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isDark, setIsDark] = useState(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('kanban-theme') === 'dark';
  });

  // Sync Tailwind dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem('kanban-theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('kanban-theme', 'light');
    }
  }, [isDark]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const board = activeBoardId ? boards[activeBoardId] : null;
  const activeTask = activeTaskId ? tasks[activeTaskId] : null;
  const selectedTask = selectedTaskId ? (tasks[selectedTaskId] ?? null) : null;

  const query = searchQuery.trim().toLowerCase();

  const handleDragStart = (event: DragStartEvent) => {
    setActiveTaskId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTaskId(null);

    if (!over) return;

    const taskId = String(active.id);
    const overId = String(over.id);

    if (taskId === overId) return;

    const draggedTask = tasks[taskId];
    if (!draggedTask) return;

    const fromColumnId = draggedTask.columnId;

    const overTask = tasks[overId];
    if (overTask) {
      const toColumnId = overTask.columnId;
      const toColumn = columns[toColumnId];
      if (!toColumn) return;

      const newIndex = toColumn.taskIds.indexOf(overId);
      moveTask({
        taskId,
        fromColumnId,
        toColumnId,
        newIndex: newIndex === -1 ? toColumn.taskIds.length : newIndex,
      });
      return;
    }

    const overColumn = columns[overId];
    if (overColumn) {
      moveTask({
        taskId,
        fromColumnId,
        toColumnId: overColumn.id,
        newIndex: overColumn.taskIds.length,
      });
    }
  };

  if (!board) {
    return (
      <div className="flex h-screen items-center justify-center text-muted-foreground">
        No active board selected.
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Top header */}
      <header className="flex items-center justify-between border-b px-6 py-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight">{board.title}</h1>
          {board.description && (
            <p className="text-sm text-muted-foreground">{board.description}</p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsDark((prev) => !prev)}
            aria-label="Toggle dark mode"
            className="flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted"
          >
            {isDark ? (
              <>
                <Sun className="h-3.5 w-3.5" />
                Light
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5" />
                Dark
              </>
            )}
          </button>

          <button
            onClick={resetBoard}
            className="flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset demo data
          </button>
        </div>
      </header>

      {/* Search & Filter Toolbar */}
      <FilterBar labels={board.labels} />

      {/* Drag-and-Drop Columns Area */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <main className="flex flex-1 items-start gap-4 overflow-x-auto p-6">
          {board.columnIds.map((colId) => {
            const column = columns[colId];
            if (!column) return null;

            const columnTasks = column.taskIds
              .map((taskId) => tasks[taskId])
              .filter(Boolean)
              .filter((task) => {
                const matchesSearch =
                  query === '' ||
                  task.title.toLowerCase().includes(query) ||
                  (task.description?.toLowerCase().includes(query) ?? false);
                const matchesPriority =
                  selectedPriority === 'all' ||
                  task.priority === selectedPriority;
                const matchesLabel =
                  selectedLabelId === 'all' ||
                  task.labelIds.includes(selectedLabelId);

                return matchesSearch && matchesPriority && matchesLabel;
              });

            return (
              <Column
                key={column.id}
                column={column}
                tasks={columnTasks}
                labels={board.labels}
                onSelectTask={setSelectedTaskId}
              />
            );
          })}
        </main>

        <DragOverlay>
          {activeTask ? (
            <TaskCard task={activeTask} labels={board.labels} isOverlay />
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Task Editor Modal */}
      <TaskModal
        task={selectedTask}
        labels={board.labels}
        onClose={() => setSelectedTaskId(null)}
      />
    </div>
  );
}