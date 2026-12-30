import { create } from 'zustand';
import type { Priority } from '@/features/board/types';

interface FilterState {
  searchQuery: string;
  selectedPriority: Priority | 'all';
  selectedLabelId: string | 'all';
  setSearchQuery: (query: string) => void;
  setPriority: (priority: Priority | 'all') => void;
  setLabelId: (labelId: string | 'all') => void;
  clearFilters: () => void;
}

export const useFilterStore = create<FilterState>((set) => ({
  searchQuery: '',
  selectedPriority: 'all',
  selectedLabelId: 'all',
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setPriority: (selectedPriority) => set({ selectedPriority }),
  setLabelId: (selectedLabelId) => set({ selectedLabelId }),
  clearFilters: () =>
    set({
      searchQuery: '',
      selectedPriority: 'all',
      selectedLabelId: 'all',
    }),
}));