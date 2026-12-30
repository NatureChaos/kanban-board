import { Search, X } from 'lucide-react';
import type { Label, Priority } from '@/features/board/types';
import { useFilterStore } from '../useFilterStore';

interface FilterBarProps {
  labels: Record<string, Label>;
}

const PRIORITIES: (Priority | 'all')[] = ['all', 'low', 'medium', 'high', 'urgent'];

export function FilterBar({ labels }: FilterBarProps) {
  const {
    searchQuery,
    selectedPriority,
    selectedLabelId,
    setSearchQuery,
    setPriority,
    setLabelId,
    clearFilters,
  } = useFilterStore();

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedPriority !== 'all' ||
    selectedLabelId !== 'all';

  return (
    <div className="flex flex-wrap items-center gap-3 border-b bg-muted/20 px-6 py-3">
      {/* Search Input */}
      <div className="relative min-w-52 flex-1 max-w-xs">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search tasks..."
          className="w-full rounded-md border bg-background py-1.5 pr-8 pl-8 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            aria-label="Clear search"
            className="absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Priority Dropdown */}
      <select
        value={selectedPriority}
        onChange={(e) => setPriority(e.target.value as Priority | 'all')}
        aria-label="Filter by priority"
        className="rounded-md border bg-background px-2.5 py-1.5 text-xs font-medium capitalize outline-none focus:ring-2 focus:ring-ring"
      >
        {PRIORITIES.map((p) => (
          <option key={p} value={p}>
            {p === 'all' ? 'All priorities' : p}
          </option>
        ))}
      </select>

      {/* Label Dropdown */}
      <select
        value={selectedLabelId}
        onChange={(e) => setLabelId(e.target.value)}
        aria-label="Filter by label"
        className="rounded-md border bg-background px-2.5 py-1.5 text-xs font-medium outline-none focus:ring-2 focus:ring-ring"
      >
        <option value="all">All labels</option>
        {Object.values(labels).map((label) => (
          <option key={label.id} value={label.id}>
            {label.name}
          </option>
        ))}
      </select>

      {/* Clear Filters Button */}
      {hasActiveFilters && (
        <button
          onClick={clearFilters}
          className="flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" />
          Clear filters
        </button>
      )}
    </div>
  );
}