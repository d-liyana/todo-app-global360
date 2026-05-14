using System.Collections.Concurrent;
using TodoApi.Models;

namespace TodoApi.Repositories;

public sealed class InMemoryTodoRepository : ITodoRepository
{
    private readonly ConcurrentDictionary<Guid, TodoItem> _items = new();

    public IReadOnlyList<TodoItem> GetAll() =>
        _items.Values.OrderByDescending(t => t.CreatedAt).ToList();

    public TodoItem? Find(Guid id) => _items.TryGetValue(id, out var item) ? item : null;

    public void Add(TodoItem item)
    {
        if (!_items.TryAdd(item.Id, item))
        {
            throw new InvalidOperationException($"Todo with id {item.Id} already exists.");
        }
    }

    public bool Update(TodoItem item)
    {
        // Only replace if the key exists — never accidentally insert.
        while (_items.TryGetValue(item.Id, out var existing))
        {
            if (_items.TryUpdate(item.Id, item, existing))
            {
                return true;
            }
        }
        return false;
    }

    public bool Remove(Guid id) => _items.TryRemove(id, out _);
}
