import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { of } from 'rxjs';
import { Todo } from '../../models/todo';
import { Layout, SortBy } from '../../models/preferences';
import { PreferencesService } from '../../services/preferences.service';
import { TodoService } from '../../services/todo.service';
import { TodoListComponent } from './todo-list';

describe('TodoListComponent', () => {
  let fixture: ComponentFixture<TodoListComponent>;
  let todos: ReturnType<typeof signal<Todo[]>>;
  let sortBy: ReturnType<typeof signal<SortBy>>;
  let layout: ReturnType<typeof signal<Layout>>;
  let removeSpy: ReturnType<typeof vi.fn>;
  let setDoneSpy: ReturnType<typeof vi.fn>;

  async function setup(
    initial: Todo[],
    initialSort: SortBy = 'date',
    initialLayout: Layout = 'list',
  ) {
    todos = signal(initial);
    sortBy = signal(initialSort);
    layout = signal(initialLayout);
    removeSpy = vi.fn().mockReturnValue(of(void 0));
    setDoneSpy = vi.fn().mockImplementation((id: string, done: boolean) =>
      of({ id, title: 't', createdAt: '', isDone: done }),
    );

    await TestBed.configureTestingModule({
      imports: [TodoListComponent],
      providers: [
        { provide: TodoService, useValue: { todos, remove: removeSpy, setDone: setDoneSpy } },
        { provide: PreferencesService, useValue: { sortBy, layout } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TodoListComponent);
    fixture.detectChanges();
  }

  function makeTodo(over: Partial<Todo> = {}): Todo {
    return {
      id: crypto.randomUUID(),
      title: 't',
      createdAt: '2026-05-13T10:00:00Z',
      isDone: false,
      ...over,
    };
  }

  it('renders the empty state when there are no todos', async () => {
    await setup([]);
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('No todos yet');
    expect(fixture.nativeElement.querySelector('ul')).toBeNull();
  });

  it('renders one row per todo with its title in list layout', async () => {
    await setup([
      makeTodo({ id: '1', title: 'first', createdAt: '2026-05-13T10:00:00Z' }),
      makeTodo({ id: '2', title: 'second', createdAt: '2026-05-13T11:00:00Z' }),
    ]);

    const rows = fixture.nativeElement.querySelectorAll('li');
    expect(rows.length).toBe(2);
    // date sort = newest first → 'second' is shown first
    expect(rows[0].textContent).toContain('second');
    expect(rows[1].textContent).toContain('first');
  });

  it('sorts undone before done when sortBy is "done"', async () => {
    await setup(
      [
        makeTodo({ id: 'a', title: 'done one', createdAt: '2026-05-13T11:00:00Z', isDone: true }),
        makeTodo({ id: 'b', title: 'not done', createdAt: '2026-05-13T10:00:00Z', isDone: false }),
      ],
      'done',
    );

    const rows = fixture.nativeElement.querySelectorAll('li');
    expect(rows[0].textContent).toContain('not done');
    expect(rows[1].textContent).toContain('done one');
  });

  it('renders a grid in card layout', async () => {
    await setup([makeTodo()], 'date', 'card');

    const ul = fixture.nativeElement.querySelector('ul');
    expect(ul.className).toContain('grid');
  });

  it('calls service.setDone with the inverted state when checkbox toggles', async () => {
    const todo = makeTodo({ id: 'abc', isDone: false });
    await setup([todo]);

    const checkbox = fixture.nativeElement.querySelector(
      'input[type="checkbox"]',
    ) as HTMLInputElement;
    checkbox.dispatchEvent(new Event('change'));

    expect(setDoneSpy).toHaveBeenCalledWith('abc', true);
  });

  it('calls service.remove with the todo id when delete is clicked', async () => {
    await setup([makeTodo({ id: 'abc' })]);

    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    button.click();

    expect(removeSpy).toHaveBeenCalledWith('abc');
  });
});
