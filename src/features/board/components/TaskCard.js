import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Calendar, CheckSquare, GripVertical, Trash2 } from 'lucide-react';
import { useBoardStore } from '../store/useBoardStore';
const PRIORITY_STYLES = {
    low: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    medium: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
    high: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
    urgent: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
};
const LABEL_STYLES = {
    slate: 'bg-slate-100 text-slate-700',
    blue: 'bg-blue-100 text-blue-700',
    green: 'bg-emerald-100 text-emerald-700',
    amber: 'bg-amber-100 text-amber-700',
    rose: 'bg-rose-100 text-rose-700',
    violet: 'bg-violet-100 text-violet-700',
};
export function TaskCard({ task, labels, isOverlay = false, onSelect, }) {
    const deleteTask = useBoardStore((s) => s.deleteTask);
    const completedSubtasks = task.subtasks.filter((st) => st.completed).length;
    const { attributes, listeners, setNodeRef, transform, transition, isDragging, } = useSortable({
        id: task.id,
        data: {
            type: 'Task',
            task,
        },
        disabled: isOverlay,
    });
    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };
    if (isDragging && !isOverlay) {
        return (_jsx("div", { ref: setNodeRef, style: style, className: "h-24 rounded-lg border-2 border-dashed border-primary/40 bg-muted/50" }));
    }
    return (_jsxs("div", { ref: isOverlay ? undefined : setNodeRef, style: isOverlay ? undefined : style, onClick: () => {
            if (!isOverlay)
                onSelect?.(task.id);
        }, className: `group rounded-lg border bg-card p-3 transition-shadow ${isOverlay
            ? 'rotate-2 scale-105 cursor-grabbing shadow-xl ring-2 ring-primary/20'
            : 'cursor-pointer shadow-xs hover:shadow-md'}`, children: [_jsxs("div", { className: "mb-2 flex items-center justify-between gap-2", children: [_jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx("button", { ...attributes, ...listeners, onClick: (e) => e.stopPropagation(), "aria-label": `Drag ${task.title}`, className: "cursor-grab touch-none rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground active:cursor-grabbing", children: _jsx(GripVertical, { className: "h-3.5 w-3.5" }) }), _jsx("span", { className: `rounded-full px-2 py-0.5 text-xs font-medium capitalize ${PRIORITY_STYLES[task.priority]}`, children: task.priority })] }), _jsx("button", { onClick: (e) => {
                            e.stopPropagation();
                            deleteTask(task.id);
                        }, "aria-label": `Delete ${task.title}`, className: "rounded p-1 text-muted-foreground opacity-0 transition-opacity hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100 focus:opacity-100", children: _jsx(Trash2, { className: "h-3.5 w-3.5" }) })] }), _jsx("h4", { className: "text-sm font-medium leading-snug text-card-foreground", children: task.title }), task.description && (_jsx("p", { className: "mt-1 line-clamp-2 text-xs text-muted-foreground", children: task.description })), task.labelIds.length > 0 && (_jsx("div", { className: "mt-2.5 flex flex-wrap gap-1.5", children: task.labelIds.map((id) => {
                    const label = labels[id];
                    if (!label)
                        return null;
                    return (_jsx("span", { className: `rounded px-1.5 py-0.5 text-[11px] font-medium ${LABEL_STYLES[label.color]}`, children: label.name }, label.id));
                }) })), (task.subtasks.length > 0 || task.dueDate) && (_jsxs("div", { className: "mt-3 flex items-center gap-3 border-t pt-2 text-xs text-muted-foreground", children: [task.subtasks.length > 0 && (_jsxs("span", { className: "flex items-center gap-1", children: [_jsx(CheckSquare, { className: "h-3.5 w-3.5" }), completedSubtasks, "/", task.subtasks.length] })), task.dueDate && (_jsxs("span", { className: "flex items-center gap-1", children: [_jsx(Calendar, { className: "h-3.5 w-3.5" }), new Date(task.dueDate).toLocaleDateString(undefined, {
                                month: 'short',
                                day: 'numeric',
                            })] }))] }))] }));
}
