import { create } from 'zustand';
export const useFilterStore = create((set) => ({
    searchQuery: '',
    selectedPriority: 'all',
    selectedLabelId: 'all',
    setSearchQuery: (searchQuery) => set({ searchQuery }),
    setPriority: (selectedPriority) => set({ selectedPriority }),
    setLabelId: (selectedLabelId) => set({ selectedLabelId }),
    clearFilters: () => set({
        searchQuery: '',
        selectedPriority: 'all',
        selectedLabelId: 'all',
    }),
}));
