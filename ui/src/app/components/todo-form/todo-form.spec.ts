import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { of, throwError } from 'rxjs';
import { TodoService } from '../../services/todo.service';
import { TodoFormComponent } from './todo-form';

describe('TodoFormComponent', () => {
  let fixture: ComponentFixture<TodoFormComponent>;
  let addSpy: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    addSpy = vi.fn().mockReturnValue(of({ id: '1', title: 't', createdAt: '' }));

    await TestBed.configureTestingModule({
      imports: [TodoFormComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: TodoService, useValue: { add: addSpy } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TodoFormComponent);
    fixture.detectChanges();
  });

  function getInput(): HTMLInputElement {
    return fixture.nativeElement.querySelector('input[formControlName="title"]')!;
  }
  function getButton(): HTMLButtonElement {
    return fixture.nativeElement.querySelector('button[type="submit"]')!;
  }
  function setTitle(value: string): void {
    const input = getInput();
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  it('disables the submit button when title is empty', () => {
    expect(getButton().disabled).toBe(true);
  });

  it('enables the button when title is non-empty', () => {
    setTitle('buy milk');
    expect(getButton().disabled).toBe(false);
  });

  it('calls service.add and clears the input on successful submit', () => {
    setTitle('buy milk');
    fixture.nativeElement.querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(addSpy).toHaveBeenCalledWith('buy milk');
    expect(getInput().value).toBe('');
  });

  it('does not call service.add when the title is whitespace only', () => {
    setTitle('   ');
    fixture.nativeElement.querySelector('form')!.dispatchEvent(new Event('submit'));

    expect(addSpy).not.toHaveBeenCalled();
  });

  it('shows an inline error when the request fails', () => {
    addSpy.mockReturnValueOnce(throwError(() => new Error('boom')));
    setTitle('buy milk');
    fixture.nativeElement.querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    const alert = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement | null;
    expect(alert?.textContent).toContain('Could not add todo');
  });
});
