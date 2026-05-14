export type Theme = 'light' | 'dark';
export type SortBy = 'date' | 'done';
export type Layout = 'list' | 'card';

export const THEMES: readonly Theme[] = ['light', 'dark'] as const;
export const SORT_OPTIONS: readonly SortBy[] = ['date', 'done'] as const;
export const LAYOUTS: readonly Layout[] = ['list', 'card'] as const;
