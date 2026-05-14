import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { environment } from '../../environments/environment';
import { Todo } from '../models/todo';
import { TodoService } from './todo.service';

describe('TodoService', () => {
  let service: TodoService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiUrl}/todos`;
  const sample: Todo = {
    id: '1',
    title: 'one',
    createdAt: '2026-05-13T10:00:00Z',
    isDone: false,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(TodoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('load() populates the todos signal from GET', () => {
    const items: Todo[] = [
      sample,
      { id: '2', title: 'two', createdAt: '2026-05-13T11:00:00Z', isDone: true },
    ];

    service.load().subscribe();
    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('GET');
    req.flush(items);

    expect(service.todos()).toEqual(items);
  });

  it('add() POSTs the title and prepends the result to the signal', () => {
    const created: Todo = {
      id: 'new-id',
      title: 'buy milk',
      createdAt: '2026-05-13T12:00:00Z',
      isDone: false,
    };

    service.add('buy milk').subscribe();
    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ title: 'buy milk' });
    req.flush(created);

    expect(service.todos()).toEqual([created]);
  });

  it('setDone() PATCHes and replaces the item in the signal', () => {
    service.load().subscribe();
    httpMock.expectOne(baseUrl).flush([sample]);

    service.setDone(sample.id, true).subscribe();
    const req = httpMock.expectOne(`${baseUrl}/${sample.id}`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ isDone: true });
    req.flush({ ...sample, isDone: true });

    expect(service.todos()[0].isDone).toBe(true);
  });

  it('remove() DELETEs and filters the item out of the signal', () => {
    const initial: Todo[] = [
      sample,
      { id: 'b', title: 'b', createdAt: '2026-05-13T11:00:00Z', isDone: false },
    ];
    service.load().subscribe();
    httpMock.expectOne(baseUrl).flush(initial);

    service.remove(sample.id).subscribe();
    const req = httpMock.expectOne(`${baseUrl}/${sample.id}`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    expect(service.todos()).toEqual([initial[1]]);
  });
});
