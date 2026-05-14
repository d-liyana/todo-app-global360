export interface Todo {
  id: string;
  title: string;
  createdAt: string;
  isDone: boolean;
}

export interface CreateTodoRequest {
  title: string;
}

export interface UpdateTodoRequest {
  isDone: boolean;
}
