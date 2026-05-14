import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { CreateTodoRequest, Todo, UpdateTodoRequest } from '../models/todo';

@Injectable({ providedIn: 'root' })
export class TodoService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/todos`;

  private readonly _todos = signal<Todo[]>([]);
  readonly todos = this._todos.asReadonly();

  load(): Observable<Todo[]> {
    return this.http
      .get<Todo[]>(this.baseUrl)
      .pipe(tap((items) => this._todos.set(items)));
  }

  add(title: string): Observable<Todo> {
    const body: CreateTodoRequest = { title };
    return this.http
      .post<Todo>(this.baseUrl, body)
      .pipe(tap((created) => this._todos.update((items) => [created, ...items])));
  }

  setDone(id: string, isDone: boolean): Observable<Todo> {
    const body: UpdateTodoRequest = { isDone };
    return this.http
      .patch<Todo>(`${this.baseUrl}/${id}`, body)
      .pipe(
        tap((updated) =>
          this._todos.update((items) => items.map((t) => (t.id === id ? updated : t))),
        ),
      );
  }

  remove(id: string): Observable<void> {
    return this.http
      .delete<void>(`${this.baseUrl}/${id}`)
      .pipe(tap(() => this._todos.update((items) => items.filter((t) => t.id !== id))));
  }
}
