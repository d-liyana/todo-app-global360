using TodoApi.Models;

namespace TodoApi.Repositories;

public interface ITodoRepository
{
    IReadOnlyList<TodoItem> GetAll();
    TodoItem? Find(Guid id);
    void Add(TodoItem item);
    bool Update(TodoItem item);
    bool Remove(Guid id);
}
