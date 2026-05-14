import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TodoService } from '../../services/todo.service';

@Component({
  selector: 'app-todo-form',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      [formGroup]="form"
      (ngSubmit)="submit()"
      class="flex gap-2 items-stretch"
      novalidate
    >
      <input
        type="text"
        formControlName="title"
        placeholder="What needs doing?"
        maxlength="200"
        aria-label="New todo title"
        title="Type a todo (up to 200 characters) and press Enter"
        autocomplete="off"
        class="flex-1 min-w-0 rounded-md border border-slate-300 dark:border-slate-600
               bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100
               placeholder-slate-400 dark:placeholder-slate-500
               px-3 py-2 text-base sm:text-sm
               focus:outline-none focus:ring-2 focus:ring-blue-500
               focus:border-transparent disabled:bg-slate-100 disabled:cursor-not-allowed
               dark:disabled:bg-slate-800"
        [attr.disabled]="submitting() ? '' : null"
      />
      <button
        type="submit"
        [disabled]="form.invalid || submitting()"
        title="Add this todo to your list"
        class="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white
               hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500
               disabled:bg-slate-300 disabled:cursor-not-allowed dark:disabled:bg-slate-700"
      >
        Add
      </button>
    </form>
    @if (error()) {
      <p
        class="mt-2 text-sm text-red-600 dark:text-red-300"
        role="alert"
        aria-live="assertive"
      >
        {{ error() }}
      </p>
    }
  `,
})
export class TodoFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly todoService = inject(TodoService);

  protected readonly submitting = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(200)]],
  });

  submit(): void {
    const title = this.form.controls.title.value.trim();
    if (!title || this.form.invalid) {
      return;
    }

    this.submitting.set(true);
    this.error.set(null);

    this.todoService.add(title).subscribe({
      next: () => {
        this.form.reset();
        this.submitting.set(false);
      },
      error: () => {
        this.error.set('Could not add todo. Please try again.');
        this.submitting.set(false);
      },
    });
  }
}
