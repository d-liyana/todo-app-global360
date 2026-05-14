import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SortBy } from '../../models/preferences';
import { PreferencesService } from '../../services/preferences.service';

@Component({
  selector: 'app-preferences-bar',
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-wrap items-center gap-x-3 gap-y-2 justify-between">
      <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
        <label class="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
          <span>Sort:</span>
          <select
            [value]="prefs.sortBy()"
            (change)="onSortChange($event)"
            aria-label="Sort order"
            title="Choose how to order the list"
            class="rounded-md border border-slate-300 dark:border-slate-600
                   bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100
                   px-2 py-1.5 sm:py-1 text-base sm:text-sm
                   focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="date">Date added</option>
            <option value="done">Done status</option>
          </select>
        </label>

        <div
          class="inline-flex rounded-md border border-slate-300 dark:border-slate-600 overflow-hidden"
          role="group"
          aria-label="Layout"
        >
          <button
            type="button"
            (click)="prefs.setLayout('list')"
            [attr.aria-pressed]="prefs.layout() === 'list'"
            title="Show items as a vertical list"
            class="px-3 py-1.5 sm:py-1 text-sm transition-colors
                   focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset"
            [class]="
              prefs.layout() === 'list'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-slate-700 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
            "
          >
            List
          </button>
          <button
            type="button"
            (click)="prefs.setLayout('card')"
            [attr.aria-pressed]="prefs.layout() === 'card'"
            title="Show items as cards in a grid"
            class="px-3 py-1.5 sm:py-1 text-sm transition-colors border-l border-slate-300 dark:border-slate-600
                   focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset"
            [class]="
              prefs.layout() === 'card'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-slate-700 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
            "
          >
            Cards
          </button>
        </div>
      </div>

      <button
        type="button"
        (click)="prefs.toggleTheme()"
        [title]="
          prefs.isDark() ? 'Switch to light theme' : 'Switch to dark theme'
        "
        class="rounded-md border border-slate-300 dark:border-slate-600
               bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200
               px-3 py-1.5 sm:py-1 text-sm hover:bg-slate-50 dark:hover:bg-slate-800
               focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        {{ prefs.isDark() ? 'Light mode' : 'Dark mode' }}
      </button>
    </div>
  `,
})
export class PreferencesBarComponent {
  protected readonly prefs = inject(PreferencesService);

  onSortChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value as SortBy;
    this.prefs.setSortBy(value);
  }
}
