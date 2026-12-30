import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { initialSeedState } from '../seed';
import type { Id, KanbanState, MoveTaskPayload, Priority, Task } from '../types';

interface BoardActions {
  addTask: (columnId: Id, title: string, priority?: Priority) => void;
  deleteTask: (taskId: Id) => void;
  updateTask: (
    taskId: Id,
    updates: Partial<Omit<Task, 'id' | 'boardId' | 'createdAt'>>
  ) => void;
  toggleSubtask: (taskId: Id, subtaskId: Id) => void;
  moveTask: (payload: MoveTaskPayload) => void;
  resetBoard: () => void;
}

type BoardStore = KanbanState & BoardActions;

export const useBoardStore = create<BoardStore>()(
  persist(
    (set) => ({
      ...initialSeedState,

      addTask: (columnId, title, priority = 'medium') =>
        set((state) => {
          const column = state.columns[columnId];
          if (!column) return state;

          const id = `task-${crypto.randomUUID().slice(0, 8)}`;
          const now = new Date().toISOString();

          const newTask: Task = {
            id,
            boardId: column.boardId,
            columnId,
            title: title.trim(),
            priority,
            labelIds: [],
            subtasks: [],
            createdAt: now,
            updatedAt: now,
          };

          return {
            tasks: { ...state.tasks, [id]: newTask },
            columns: {
              ...state.columns,
              [columnId]: {
                ...column,
                taskIds: [id, ...column.taskIds],
              },
            },
          };
        }),

      deleteTask: (taskId) =>
        set((state) => {
          const task = state.tasks[taskId];
          if (!task) return state;

          const column = state.columns[task.columnId];
          const remainingTasks = { ...state.tasks };
          delete remainingTasks[taskId];

          return {
            tasks: remainingTasks,
            columns: column
              ? {
                  ...state.columns,
                  [column.id]: {
                    ...column,
                    taskIds: column.taskIds.filter((id) => id !== taskId),
                  },
                }
              : state.columns,
          };
        }),

      updateTask: (taskId, updates) =>
        set((state) => {
          const task = state.tasks[taskId];
          if (!task) return state;

          return {
            tasks: {
              ...state.tasks,
              [taskId]: {
                ...task,
                ...updates,
                updatedAt: new Date().toISOString(),
              },
            },
          };
        }),

      toggleSubtask: (taskId, subtaskId) =>
        set((state) => {
          const task = state.tasks[taskId];
          if (!task) return state;

          return {
            tasks: {
              ...state.tasks,
              [taskId]: {
                ...task,
                subtasks: task.subtasks.map((st) =>
                  st.id === subtaskId ? { ...st, completed: !st.completed } : st
                ),
                updatedAt: new Date().toISOString(),
              },
            },
          };
        }),

      moveTask: ({ taskId, fromColumnId, toColumnId, newIndex }) =>
        set((state) => {
          const fromColumn = state.columns[fromColumnId];
          const toColumn = state.columns[toColumnId];
          const task = state.tasks[taskId];
          if (!fromColumn || !toColumn || !task) return state;

          if (fromColumnId === toColumnId) {
            const nextTaskIds = [...fromColumn.taskIds];
            const oldIndex = nextTaskIds.indexOf(taskId);
            if (oldIndex === -1) return state;

            nextTaskIds.splice(oldIndex, 1);
            nextTaskIds.splice(newIndex, 0, taskId);

            return {
              columns: {
                ...state.columns,
                [fromColumnId]: { ...fromColumn, taskIds: nextTaskIds },
              },
            };
          }

          const fromTaskIds = fromColumn.taskIds.filter((id) => id !== taskId);
          const toTaskIds = [...toColumn.taskIds];
          toTaskIds.splice(newIndex, 0, taskId);

          return {
            tasks: {
              ...state.tasks,
              [taskId]: {
                ...task,
                columnId: toColumnId,
                updatedAt: new Date().toISOString(),
              },
            },
            columns: {
              ...state.columns,
              [fromColumnId]: { ...fromColumn, taskIds: fromTaskIds },
              [toColumnId]: { ...toColumn, taskIds: toTaskIds },
            },
          };
        }),

      resetBoard: () => set(initialSeedState),
    }),
    {
      name: 'kanban-board-storage',
    }
  )
);