using TodoApi.Models;

namespace TodoApi.Services;

public interface ITodoService
{
    IReadOnlyList<TodoItem> GetAll();
    TodoItem Create(string title);
    TodoItem? SetDone(Guid id, bool isDone);
    bool Delete(Guid id);
}
