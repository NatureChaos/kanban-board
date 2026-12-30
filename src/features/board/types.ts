export type Id = string;
export type ISODateString = string;

export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export interface Label {
    id: Id;
    name: string;
    color: 'slate' | 'blue' | 'green' | 'amber' | 'rose' | 'violet';
}

export interface Subtask {
    id: Id;
    title: string;
    completed: boolean;
}

export interface Task {
    id: Id;
    boardId: Id;
    columnId: Id;
    title: string;
    description?: string;
    priority: Priority;
    labelIds: Id[];
    subtasks: Subtask[];
    dueDate?: ISODateString;
    createdAt: ISODateString;
    updatedAt: ISODateString;
}

export interface Column {
    id: Id;
    boardId: Id;
    title: string;
    taskIds: Id[];
    wipLimit?: number;
}

export interface Board {
    id: Id;
    title: string;
    description?: string;
    columnIds: Id[];
    labels: Record<Id, Label>;
    createdAt: ISODateString;
    updatedAt: ISODateString;
}

export interface KanbanState {
    activeBoardId: Id | null;
    boards: Record<Id, Board>;
    columns: Record<Id, Column>;
    tasks: Record<Id, Task>;
}

export interface MoveTaskPayload {
    taskId: Id;
    fromColumnId: Id;
    toColumnId: Id;
    newIndex: number;
}