import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import { useBoardStore } from '../store/useBoardStore';
import { TaskCard } from './TaskCard';
export function Column({ column, tasks, labels, onSelectTask }) {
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
    const isOverWip = column.wipLimit !== undefined && tasks.length > column.wipLimit;
    const handleSubmit = (e) => {
        e.preventDefault();
        if (!title.trim())
            return;
        addTask(column.id, title);
        setTitle('');
        setIsAdding(false);
    };
    return (_jsxs("section", { ref: setNodeRef, className: `flex w-72 shrink-0 flex-col rounded-xl border p-3 transition-colors ${isOver ? 'border-primary/50 bg-primary/5' : 'bg-muted/40'}`, children: [_jsx("header", { className: "mb-3 flex items-center justify-between px-1", children: _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("h3", { className: "text-sm font-semibold tracking-tight", children: column.title }), _jsxs("span", { className: `rounded-full px-2 py-0.5 text-xs font-medium ${isOverWip
                                ? 'bg-rose-100 text-rose-700'
                                : 'bg-background text-muted-foreground'}`, children: [tasks.length, column.wipLimit ? ` / ${column.wipLimit}` : ''] })] }) }), _jsx(SortableContext, { items: column.taskIds, strategy: verticalListSortingStrategy, children: _jsx("div", { className: "flex min-h-16 flex-1 flex-col gap-2.5 overflow-y-auto", children: tasks.length === 0 ? (_jsx("div", { className: "rounded-lg border border-dashed p-4 text-center text-xs text-muted-foreground", children: "Drop a task here" })) : (tasks.map((task) => (_jsx(TaskCard, { task: task, labels: labels, onSelect: onSelectTask }, task.id)))) }) }), _jsx("div", { className: "mt-3", children: isAdding ? (_jsxs("form", { onSubmit: handleSubmit, className: "space-y-2", children: [_jsx("input", { autoFocus: true, type: "text", value: title, onChange: (e) => setTitle(e.target.value), placeholder: "Task title...", className: "w-full rounded-md border bg-background px-2.5 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring" }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("button", { type: "submit", className: "rounded-md bg-primary px-3 py-1 text-xs font-medium text-primary-foreground hover:opacity-90", children: "Add" }), _jsx("button", { type: "button", onClick: () => {
                                        setIsAdding(false);
                                        setTitle('');
                                    }, className: "rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-muted", children: "Cancel" })] })] })) : (_jsxs("button", { onClick: () => setIsAdding(true), className: "flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-background hover:text-foreground", children: [_jsx(Plus, { className: "h-3.5 w-3.5" }), "Add task"] })) })] }));
}
