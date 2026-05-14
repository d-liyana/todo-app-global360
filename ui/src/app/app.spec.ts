import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { App } from './app';
import { Todo } from './models/todo';
import { PreferencesService } from './services/preferences.service';
import { TodoService } from './services/todo.service';

describe('App', () => {
  async function configure(
    loadReturn: Observable<Todo[]>,
    todosSignal = signal<Todo[]>([]),
  ) {
    const todoService = {
      todos: todosSignal,
      load: vi.fn().mockReturnValue(loadReturn),
      add: vi.fn(),
      setDone: vi.fn(),
      remove: vi.fn(),
    };
    const preferencesService = {
      theme: signal('light'),
      sortBy: signal('date'),
      layout: signal('list'),
      isDark: signal(false),
      toggleTheme: vi.fn(),
      setSortBy: vi.fn(),
      setLayout: vi.fn(),
    };
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        { provide: TodoService, useValue: todoService },
        { provide: PreferencesService, useValue: preferencesService },
      ],
    }).compileComponents();
    return { todoService, preferencesService };
  }

  it('calls TodoService.load on init', async () => {
    const { todoService } = await configure(of([]));
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    expect(todoService.load).toHaveBeenCalledTimes(1);
  });

  it('shows an inline error if loading fails', async () => {
    await configure(throwError(() => new Error('network')) as Observable<Todo[]>);
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const alert = (fixture.nativeElement as HTMLElement).querySelector('[role="alert"]');
    expect(alert?.textContent).toContain('Could not load todos');
  });

  it('shows a tooltip on the counter', async () => {
    await configure(of([]));
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const counter = (fixture.nativeElement as HTMLElement).querySelector(
      '[aria-label="Done versus total"]',
    );
    expect(counter?.getAttribute('title')).toContain('Items marked done');
    expect(counter?.getAttribute('aria-live')).toBe('polite');
  });

  it('renders a help button with a tooltip explaining the add flow', async () => {
    await configure(of([]));
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const helpButton = root.querySelector('button[aria-label="How to add a todo"]');
    expect(helpButton).not.toBeNull();
    expect(helpButton?.getAttribute('aria-describedby')).toBe('todo-help-tooltip');

    const tooltip = root.querySelector('#todo-help-tooltip');
    expect(tooltip?.getAttribute('role')).toBe('tooltip');
    const text = tooltip?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
    expect(text).toContain('Start typing and hit Enter');
    expect(text).toContain('Press Tab');
  });

  it('shows the done / total counter', async () => {
    const todos = signal<Todo[]>([
      { id: '1', title: 'a', createdAt: '2026-05-13T10:00:00Z', isDone: true },
      { id: '2', title: 'b', createdAt: '2026-05-13T11:00:00Z', isDone: false },
      { id: '3', title: 'c', createdAt: '2026-05-13T12:00:00Z', isDone: true },
    ]);
    await configure(of(todos()), todos);
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const counter = (fixture.nativeElement as HTMLElement).querySelector(
      '[aria-label="Done versus total"]',
    );
    expect(counter?.textContent?.replace(/\s+/g, ' ').trim()).toBe('2 / 3 done');
  });
});
