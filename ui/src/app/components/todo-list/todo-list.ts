import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Todo } from '../../models/todo';
import { PreferencesService } from '../../services/preferences.service';
import { TodoService } from '../../services/todo.service';

@Component({
  selector: 'app-todo-list',
  imports: [DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (sortedTodos().length === 0) {
      <p class="text-center text-slate-600 dark:text-slate-300 italic py-8">
        No todos yet — add one above.
      </p>
    } @else {
      @switch (prefs.layout()) {
        @case ('card') {
          <ul class="grid grid-cols-1 sm:grid-cols-2 gap-3" role="list">
            @for (todo of sortedTodos(); track todo.id) {
              <li
                class="rounded-lg border border-slate-200 bg-white p-4 shadow-sm
                       dark:border-slate-700 dark:bg-slate-800"
              >
                <div class="flex items-start gap-3">
                  <input
                    type="checkbox"
                    [checked]="todo.isDone"
                    (change)="toggle(todo)"
                    [attr.aria-label]="'Mark ' + todo.title + ' as ' + (todo.isDone ? 'not done' : 'done')"
                    [title]="todo.isDone ? 'Mark as not done' : 'Mark as done'"
                    class="mt-1 h-5 w-5 sm:h-4 sm:w-4 rounded border-slate-300 text-blue-600
                           focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-700
                           cursor-pointer"
                  />
                  <div class="min-w-0 flex-1">
                    <p
                      class="text-sm text-slate-900 dark:text-slate-100 break-words"
                      [class.line-through]="todo.isDone"
                      [class.text-slate-500]="todo.isDone"
                    >
                      {{ todo.title }}
                    </p>
                    <p class="text-xs text-slate-600 dark:text-slate-300 mt-1">
                      Added {{ todo.createdAt | date: 'short' }}
                    </p>
                  </div>
                  <button
                    type="button"
                    (click)="delete(todo)"
                    [attr.aria-label]="'Delete ' + todo.title"
                    title="Delete this todo"
                    class="rounded-md px-2 py-1.5 sm:py-1 text-xs font-medium text-red-700
                           hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500
                           dark:text-red-300 dark:hover:bg-red-950/40 flex-shrink-0"
                  >
                    Delete
                  </button>
                </div>
              </li>
            }
          </ul>
        }
        @default {
          <ul
            class="divide-y divide-slate-200 dark:divide-slate-700 rounded-md border
                   border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
          >
            @for (todo of sortedTodos(); track todo.id) {
              <li
                class="flex items-center gap-3 px-4 py-3"
              >
                <input
                  type="checkbox"
                  [checked]="todo.isDone"
                  (change)="toggle(todo)"
                  [attr.aria-label]="'Mark ' + todo.title + ' as ' + (todo.isDone ? 'not done' : 'done')"
                  [title]="todo.isDone ? 'Mark as not done' : 'Mark as done'"
                  class="h-5 w-5 sm:h-4 sm:w-4 rounded border-slate-300 text-blue-600
                         focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-700
                         cursor-pointer flex-shrink-0"
                />
                <div class="min-w-0 flex-1">
                  <p
                    class="text-sm text-slate-900 dark:text-slate-100 truncate"
                    [class.line-through]="todo.isDone"
                    [class.text-slate-500]="todo.isDone"
                  >
                    {{ todo.title }}
                  </p>
                  <p class="text-xs text-slate-600 dark:text-slate-300">
                    Added {{ todo.createdAt | date: 'short' }}
                  </p>
                </div>
                <button
                  type="button"
                  (click)="delete(todo)"
                  [attr.aria-label]="'Delete ' + todo.title"
                  class="rounded-md px-3 py-2 sm:py-1.5 text-xs font-medium text-red-700
                         hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500
                         dark:text-red-300 dark:hover:bg-red-950/40 flex-shrink-0"
                >
                  Delete
                </button>
              </li>
            }
          </ul>
        }
      }
    }
  `,
})
export class TodoListComponent {
  private readonly todoService = inject(TodoService);
  protected readonly prefs = inject(PreferencesService);

  protected readonly sortedTodos = computed<Todo[]>(() => {
    const todos = this.todoService.todos();
    if (this.prefs.sortBy() === 'done') {
      // Undone first, then done — within each group, newest first.
      return [...todos].sort((a, b) => {
        if (a.isDone !== b.isDone) {
          return a.isDone ? 1 : -1;
        }
        return b.createdAt.localeCompare(a.createdAt);
      });
    }
    return [...todos].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  });

  toggle(todo: Todo): void {
    this.todoService.setDone(todo.id, !todo.isDone).subscribe();
  }

  delete(todo: Todo): void {
    this.todoService.remove(todo.id).subscribe();
  }
}
