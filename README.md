# Collaborative Kanban Board

A modern, accessible Kanban task-management application modeled after Linear and Trello. Built with React, TypeScript, and a normalized client-side state architecture for snappy drag-and-drop workflows, real-time filtering, and persistent local state.

> **Live Demo:** [View Live Kanban Board](https://kanban-board-mvxf.vercel.app)

---

## Key Features

- **Accessible Drag-and-Drop:** Reorder tasks within columns or move them across workflow stages using mouse, touch, or keyboard controls (`dnd-kit`).
- **Task Management Modal:** Create, edit, and delete tasks with inline validation (`React Hook Form` + `Zod`), priority levels, label toggles, and interactive subtask checklists.
- **Live Search & Multi-Facet Filtering:** Filter cards instantaneously by keyword, priority, or label with one-click filter clearing—without mutating underlying board data.
- **WIP Limit Indicators:** Visual column warnings when task counts exceed configured work-in-progress thresholds.
- **Persistent State & Theme:** Automatic `localStorage` persistence for both board data and light/dark mode preference, plus a one-click demo data reset.

---

## Tech Stack

| Category | Technology |
| --- | --- |
| **Framework** | React 19, Vite, TypeScript |
| **Styling & UI** | Tailwind CSS v4, shadcn/ui, Lucide React |
| **State Management** | Zustand (with `persist` middleware) |
| **Drag & Drop** | `@dnd-kit/core`, `@dnd-kit/sortable` |
| **Forms & Validation** | React Hook Form, Zod |
| **Testing** | Vitest |

---

## Architecture & Engineering Decisions

- **Feature-Based Structure:** Code is organized by domain (`src/features/board`, `src/features/task-editor`, `src/features/filters`) rather than by file type, keeping related components, stores, and types co-located and scalable.
- **Normalized Data Schema:** Boards, columns, and tasks are stored as flat dictionaries keyed by ID (`Record<string, Entity>`) with ordered `taskIds` arrays. This prevents deeply nested updates and keeps drag-and-drop reordering `O(1)` to look up and straightforward to test.
- **Separated Domain vs. UI State:** Persisted Kanban data lives in `useBoardStore`, while ephemeral search and filter controls live in a dedicated `useFilterStore`. Changing filters never triggers unnecessary `localStorage` writes or mutates task records.
- **Schema-Driven Validation:** Task editing enforces runtime and compile-time type safety via a shared Zod schema integrated directly with React Hook Form.

---

## Getting Started

### Prerequisites
- Node.js 18+ and npm

### Installation
```bash
git clone [https://github.com/](https://github.com/)<your-username>/<your-repo-name>.git
cd <your-repo-name>
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Vite development server |
| `npm run build` | Type-checks with TypeScript and builds for production |
| `npm run preview` | Previews the production build locally |
| `npm test` | Runs Vitest unit tests for core store actions |
| `npm run lint` | Runs ESLint across the codebase |

---

## Future Roadmap

- Multi-board switcher with board creation/deletion
- Undo/redo history for drag-and-drop and task mutations
- Real-time collaborative sync via WebSockets or Supabase