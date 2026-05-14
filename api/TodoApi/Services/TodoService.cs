using TodoApi.Models;
using TodoApi.Repositories;

namespace TodoApi.Services;

public sealed class TodoService : ITodoService
{
    private readonly ITodoRepository _repository;
    private readonly TimeProvider _time;

    public TodoService(ITodoRepository repository, TimeProvider time)
    {
        _repository = repository;
        _time = time;
    }

    public IReadOnlyList<TodoItem> GetAll() => _repository.GetAll();

    public TodoItem Create(string title)
    {
        var trimmed = title.Trim();
        if (string.IsNullOrEmpty(trimmed))
        {
            throw new ArgumentException("Title must not be empty.", nameof(title));
        }

        var item = new TodoItem(Guid.NewGuid(), trimmed, _time.GetUtcNow(), IsDone: false);
        _repository.Add(item);
        return item;
    }

    public TodoItem? SetDone(Guid id, bool isDone)
    {
        var existing = _repository.Find(id);
        if (existing is null)
        {
            return null;
        }

        var updated = existing with { IsDone = isDone };
        return _repository.Update(updated) ? updated : null;
    }

    public bool Delete(Guid id) => _repository.Remove(id);
}
