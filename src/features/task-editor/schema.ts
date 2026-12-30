import { z } from 'zod';

export const taskEditorSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required')
    .max(100, 'Title must be 100 characters or fewer'),
  description: z.string().max(1000, 'Description is too long').optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  dueDate: z.string().optional(),
  labelIds: z.array(z.string()),
});

export type TaskEditorValues = z.infer<typeof taskEditorSchema>;