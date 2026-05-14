import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { PreferencesBarComponent } from './components/preferences-bar/preferences-bar';
import { TodoFormComponent } from './components/todo-form/todo-form';
import { TodoListComponent } from './components/todo-list/todo-list';
import { TodoService } from './services/todo.service';

@Component({
  selector: 'app-root',
  imports: [PreferencesBarComponent, TodoFormComponent, TodoListComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main
      class="h-dvh flex flex-col bg-slate-50 dark:bg-slate-950
             text-slate-900 dark:text-slate-100 transition-colors"
    >
      <div
        class="mx-auto w-full max-w-2xl px-4 sm:px-6 pt-4 sm:pt-10
               flex flex-col flex-1 min-h-0"
      >
        <header class="mb-4 sm:mb-6 flex items-center justify-between gap-3">
          <h1 class="text-xl sm:text-2xl font-semibold">Todo</h1>
          <div class="flex items-center gap-2 sm:gap-3">
            <div class="relative">
              <button
                type="button"
                aria-label="How to add a todo"
                aria-describedby="todo-help-tooltip"
                class="peer h-8 w-8 sm:h-7 sm:w-7 inline-flex items-center justify-center
                       rounded-full border border-slate-300 dark:border-slate-600
                       text-sm font-semibold text-slate-600 dark:text-slate-300
                       hover:bg-slate-100 dark:hover:bg-slate-800
                       focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                ?
              </button>
              <div
                id="todo-help-tooltip"
                role="tooltip"
                class="invisible opacity-0 peer-hover:visible peer-hover:opacity-100
                       peer-focus:visible peer-focus:opacity-100
                       transition-opacity duration-100
                       absolute right-0 top-full mt-2 w-60 sm:w-64
                       max-w-[calc(100vw-2rem)] z-10
                       rounded-md bg-slate-900 text-slate-100 dark:bg-slate-700
                       text-xs leading-relaxed px-3 py-2 shadow-lg pointer-events-none"
              >
                Start typing and hit Enter to add a new todo. Press Tab to focus
                the input again and add another.
              </div>
            </div>
            <p
              class="text-sm tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap"
              aria-label="Done versus total"
              aria-live="polite"
              title="Items marked done out of total"
            >
              {{ doneCount() }} / {{ totalCount() }} done
            </p>
          </div>
        </header>

        <div
          class="mb-4 rounded-md bg-white dark:bg-slate-800 p-4 shadow-sm
                 border border-slate-200 dark:border-slate-700"
        >
          <app-todo-form />
        </div>

        <div
          class="mb-4 rounded-md bg-white dark:bg-slate-800 p-3 shadow-sm
                 border border-slate-200 dark:border-slate-700"
        >
          <app-preferences-bar />
        </div>

        @if (loadError()) {
          <p
            class="mb-3 text-sm text-red-600 dark:text-red-300"
            role="alert"
            aria-live="assertive"
          >
            {{ loadError() }}
          </p>
        }

        <div class="flex-1 min-h-0 overflow-y-auto pb-6 sm:pb-10 -mx-1 px-1">
          <app-todo-list />
        </div>
      </div>
    </main>
  `,
})
export class App implements OnInit {
  private readonly todoService = inject(TodoService);
  protected readonly loadError = signal<string | null>(null);

  protected readonly totalCount = computed(() => this.todoService.todos().length);
  protected readonly doneCount = computed(
    () => this.todoService.todos().filter((t) => t.isDone).length,
  );

  ngOnInit(): void {
    this.todoService.load().subscribe({
      error: () =>
        this.loadError.set(
          'Could not load todos. Is the API running on http://localhost:5000?',
        ),
    });
  }
}
