import { beforeEach, describe, expect, it } from 'vitest';
import { useBoardStore } from './useBoardStore';
describe('useBoardStore', () => {
    beforeEach(() => {
        useBoardStore.getState().resetBoard();
    });
    it('adds a task to a column', () => {
        const state = useBoardStore.getState();
        const firstColumnId = Object.keys(state.columns)[0];
        const initialCount = state.columns[firstColumnId].taskIds.length;
        state.addTask(firstColumnId, 'Write portfolio README');
        const updated = useBoardStore.getState();
        expect(updated.columns[firstColumnId].taskIds.length).toBe(initialCount + 1);
        const newTaskId = updated.columns[firstColumnId].taskIds[updated.columns[firstColumnId].taskIds.length - 1];
        expect(updated.tasks[newTaskId].title).toBe('Write portfolio README');
    });
    it('moves a task between columns', () => {
        const state = useBoardStore.getState();
        const [fromColId, toColId] = Object.keys(state.columns);
        const taskId = state.columns[fromColId].taskIds[0];
        state.moveTask({
            taskId,
            fromColumnId: fromColId,
            toColumnId: toColId,
            newIndex: 0,
        });
        const updated = useBoardStore.getState();
        expect(updated.columns[fromColId].taskIds).not.toContain(taskId);
        expect(updated.columns[toColId].taskIds[0]).toBe(taskId);
        expect(updated.tasks[taskId].columnId).toBe(toColId);
    });
    it('deletes a task and removes it from its column', () => {
        const state = useBoardStore.getState();
        const firstColumnId = Object.keys(state.columns)[0];
        const taskId = state.columns[firstColumnId].taskIds[0];
        state.deleteTask(taskId);
        const updated = useBoardStore.getState();
        expect(updated.tasks[taskId]).toBeUndefined();
        expect(updated.columns[firstColumnId].taskIds).not.toContain(taskId);
    });
});
