import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Plus, Trash2, X } from 'lucide-react';
import { useBoardStore } from '@/features/board/store/useBoardStore';
import { taskEditorSchema } from '../schema';
const PRIORITIES = ['low', 'medium', 'high', 'urgent'];
export function TaskModal({ task, labels, onClose }) {
    const updateTask = useBoardStore((s) => s.updateTask);
    const deleteTask = useBoardStore((s) => s.deleteTask);
    const [subtasks, setSubtasks] = useState([]);
    const [newSubtask, setNewSubtask] = useState('');
    const { register, handleSubmit, reset, watch, setValue, formState: { errors }, } = useForm({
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
        if (!task)
            return;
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
    if (!task)
        return null;
    const selectedLabelIds = watch('labelIds');
    const toggleLabel = (labelId) => {
        const next = selectedLabelIds.includes(labelId)
            ? selectedLabelIds.filter((id) => id !== labelId)
            : [...selectedLabelIds, labelId];
        setValue('labelIds', next, { shouldDirty: true });
    };
    const handleAddSubtask = (e) => {
        e.preventDefault();
        if (!newSubtask.trim())
            return;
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
    const toggleSubtaskItem = (id) => {
        setSubtasks((prev) => prev.map((st) => (st.id === id ? { ...st, completed: !st.completed } : st)));
    };
    const removeSubtaskItem = (id) => {
        setSubtasks((prev) => prev.filter((st) => st.id !== id));
    };
    const onSubmit = (values) => {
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
    return (_jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs", onClick: onClose, role: "dialog", "aria-modal": "true", "aria-labelledby": "task-modal-title", children: _jsxs("div", { className: "flex max-h-[90vh] w-full max-w-lg flex-col rounded-xl border bg-card shadow-2xl", onClick: (e) => e.stopPropagation(), children: [_jsxs("div", { className: "flex items-center justify-between border-b px-5 py-4", children: [_jsx("h2", { id: "task-modal-title", className: "text-base font-semibold", children: "Edit Task" }), _jsx("button", { onClick: onClose, "aria-label": "Close modal", className: "rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground", children: _jsx(X, { className: "h-4 w-4" }) })] }), _jsxs("form", { onSubmit: handleSubmit(onSubmit), className: "flex flex-1 flex-col overflow-y-auto", children: [_jsxs("div", { className: "space-y-4 p-5", children: [_jsxs("div", { children: [_jsx("label", { className: "mb-1 block text-xs font-medium text-muted-foreground", children: "Title" }), _jsx("input", { ...register('title'), className: "w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring" }), errors.title && (_jsx("p", { className: "mt-1 text-xs text-destructive", children: errors.title.message }))] }), _jsxs("div", { children: [_jsx("label", { className: "mb-1 block text-xs font-medium text-muted-foreground", children: "Description" }), _jsx("textarea", { ...register('description'), rows: 3, placeholder: "Add details, links, or acceptance criteria...", className: "w-full resize-none rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring" }), errors.description && (_jsx("p", { className: "mt-1 text-xs text-destructive", children: errors.description.message }))] }), _jsxs("div", { className: "grid grid-cols-2 gap-3", children: [_jsxs("div", { children: [_jsx("label", { className: "mb-1 block text-xs font-medium text-muted-foreground", children: "Priority" }), _jsx("select", { ...register('priority'), className: "w-full rounded-md border bg-background px-3 py-2 text-sm capitalize outline-none focus:ring-2 focus:ring-ring", children: PRIORITIES.map((p) => (_jsx("option", { value: p, children: p }, p))) })] }), _jsxs("div", { children: [_jsx("label", { className: "mb-1 block text-xs font-medium text-muted-foreground", children: "Due Date" }), _jsx("input", { type: "date", ...register('dueDate'), className: "w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "mb-1.5 block text-xs font-medium text-muted-foreground", children: "Labels" }), _jsx("div", { className: "flex flex-wrap gap-1.5", children: Object.values(labels).map((label) => {
                                                const active = selectedLabelIds.includes(label.id);
                                                return (_jsxs("button", { type: "button", onClick: () => toggleLabel(label.id), className: `flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${active
                                                        ? 'border-primary bg-primary text-primary-foreground'
                                                        : 'bg-background text-muted-foreground hover:bg-muted'}`, children: [active && _jsx(Check, { className: "h-3 w-3" }), label.name] }, label.id));
                                            }) })] }), _jsxs("div", { children: [_jsxs("label", { className: "mb-1.5 block text-xs font-medium text-muted-foreground", children: ["Subtasks (", subtasks.filter((s) => s.completed).length, "/", subtasks.length, ")"] }), _jsx("div", { className: "space-y-1.5", children: subtasks.map((st) => (_jsxs("div", { className: "flex items-center justify-between gap-2 rounded-md border bg-background px-2.5 py-1.5", children: [_jsxs("label", { className: "flex flex-1 cursor-pointer items-center gap-2 text-sm", children: [_jsx("input", { type: "checkbox", checked: st.completed, onChange: () => toggleSubtaskItem(st.id), className: "rounded border-muted-foreground" }), _jsx("span", { className: st.completed
                                                                    ? 'text-muted-foreground line-through'
                                                                    : '', children: st.title })] }), _jsx("button", { type: "button", onClick: () => removeSubtaskItem(st.id), "aria-label": `Remove ${st.title}`, className: "text-muted-foreground hover:text-destructive", children: _jsx(Trash2, { className: "h-3.5 w-3.5" }) })] }, st.id))) }), _jsxs("div", { className: "mt-2 flex gap-2", children: [_jsx("input", { type: "text", value: newSubtask, onChange: (e) => setNewSubtask(e.target.value), onKeyDown: (e) => {
                                                        if (e.key === 'Enter')
                                                            handleAddSubtask(e);
                                                    }, placeholder: "Add a subtask...", className: "flex-1 rounded-md border bg-background px-2.5 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring" }), _jsxs("button", { type: "button", onClick: handleAddSubtask, className: "flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium hover:bg-muted", children: [_jsx(Plus, { className: "h-3.5 w-3.5" }), "Add"] })] })] })] }), _jsxs("div", { className: "flex items-center justify-between border-t px-5 py-3", children: [_jsx("button", { type: "button", onClick: () => {
                                        deleteTask(task.id);
                                        onClose();
                                    }, className: "rounded-md px-3 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10", children: "Delete task" }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("button", { type: "button", onClick: onClose, className: "rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-muted", children: "Cancel" }), _jsx("button", { type: "submit", className: "rounded-md bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90", children: "Save changes" })] })] })] })] }) }));
}
