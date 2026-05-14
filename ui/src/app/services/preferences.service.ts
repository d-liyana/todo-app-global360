import { DOCUMENT } from '@angular/common';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { Layout, LAYOUTS, SortBy, SORT_OPTIONS, Theme, THEMES } from '../models/preferences';

const STORAGE_KEY_THEME = 'todo:theme';
const STORAGE_KEY_SORT = 'todo:sortBy';
const STORAGE_KEY_LAYOUT = 'todo:layout';

@Injectable({ providedIn: 'root' })
export class PreferencesService {
  private readonly doc = inject(DOCUMENT);

  private readonly _theme = signal<Theme>(this.initialTheme());
  private readonly _sortBy = signal<SortBy>(this.read(STORAGE_KEY_SORT, SORT_OPTIONS, 'date'));
  private readonly _layout = signal<Layout>(this.read(STORAGE_KEY_LAYOUT, LAYOUTS, 'list'));

  readonly theme = this._theme.asReadonly();
  readonly sortBy = this._sortBy.asReadonly();
  readonly layout = this._layout.asReadonly();
  readonly isDark = computed(() => this._theme() === 'dark');

  constructor() {
    effect(() => {
      const theme = this._theme();
      this.write(STORAGE_KEY_THEME, theme);
      this.doc.documentElement.classList.toggle('dark', theme === 'dark');
    });
    effect(() => this.write(STORAGE_KEY_SORT, this._sortBy()));
    effect(() => this.write(STORAGE_KEY_LAYOUT, this._layout()));
  }

  toggleTheme(): void {
    this._theme.update((t) => (t === 'dark' ? 'light' : 'dark'));
  }

  setSortBy(value: SortBy): void {
    this._sortBy.set(value);
  }

  setLayout(value: Layout): void {
    this._layout.set(value);
  }

  private initialTheme(): Theme {
    const stored = this.read<Theme>(STORAGE_KEY_THEME, THEMES, null);
    if (stored) {
      return stored;
    }
    const prefersDark =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-color-scheme: dark)').matches === true;
    return prefersDark ? 'dark' : 'light';
  }

  private read<T extends string>(
    key: string,
    allowed: readonly T[],
    fallback: T,
  ): T;
  private read<T extends string>(
    key: string,
    allowed: readonly T[],
    fallback: null,
  ): T | null;
  private read<T extends string>(
    key: string,
    allowed: readonly T[],
    fallback: T | null,
  ): T | null {
    try {
      const value = this.doc.defaultView?.localStorage?.getItem(key);
      return value && (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
    } catch {
      return fallback;
    }
  }

  private write(key: string, value: string): void {
    try {
      this.doc.defaultView?.localStorage?.setItem(key, value);
    } catch {
      // ignore (private mode, quota, etc.)
    }
  }
}
