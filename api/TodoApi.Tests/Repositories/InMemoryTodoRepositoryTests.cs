using TodoApi.Models;
using TodoApi.Repositories;

namespace TodoApi.Tests.Repositories;

public class InMemoryTodoRepositoryTests
{
    private static TodoItem NewItem(string title = "x", bool isDone = false) =>
        new(Guid.NewGuid(), title, DateTimeOffset.UtcNow, isDone);

    [Fact]
    public void GetAll_returns_items_in_newest_first_order()
    {
        var repo = new InMemoryTodoRepository();
        var older = new TodoItem(Guid.NewGuid(), "older", DateTimeOffset.UtcNow.AddMinutes(-5), false);
        var newer = new TodoItem(Guid.NewGuid(), "newer", DateTimeOffset.UtcNow, false);

        repo.Add(older);
        repo.Add(newer);

        Assert.Equal(new[] { newer, older }, repo.GetAll());
    }

    [Fact]
    public void Find_returns_item_or_null()
    {
        var repo = new InMemoryTodoRepository();
        var item = NewItem();
        repo.Add(item);

        Assert.Equal(item, repo.Find(item.Id));
        Assert.Null(repo.Find(Guid.NewGuid()));
    }

    [Fact]
    public void Update_returns_false_for_unknown_id()
    {
        var repo = new InMemoryTodoRepository();

        Assert.False(repo.Update(NewItem()));
    }

    [Fact]
    public void Update_replaces_the_stored_item()
    {
        var repo = new InMemoryTodoRepository();
        var item = NewItem(isDone: false);
        repo.Add(item);

        Assert.True(repo.Update(item with { IsDone = true }));
        Assert.True(repo.Find(item.Id)!.IsDone);
    }

    [Fact]
    public void Remove_returns_false_for_unknown_id()
    {
        var repo = new InMemoryTodoRepository();

        Assert.False(repo.Remove(Guid.NewGuid()));
    }

    [Fact]
    public void Remove_returns_true_and_drops_item()
    {
        var repo = new InMemoryTodoRepository();
        var item = NewItem();
        repo.Add(item);

        Assert.True(repo.Remove(item.Id));
        Assert.Empty(repo.GetAll());
    }

    [Fact]
    public void Add_throws_on_duplicate_id()
    {
        var repo = new InMemoryTodoRepository();
        var id = Guid.NewGuid();
        repo.Add(new TodoItem(id, "a", DateTimeOffset.UtcNow, false));

        Assert.Throws<InvalidOperationException>(() =>
            repo.Add(new TodoItem(id, "b", DateTimeOffset.UtcNow, false)));
    }

    [Fact]
    public void Concurrent_adds_and_removes_are_safe()
    {
        var repo = new InMemoryTodoRepository();
        var ids = Enumerable.Range(0, 500).Select(_ => Guid.NewGuid()).ToArray();

        Parallel.ForEach(ids, id =>
            repo.Add(new TodoItem(id, id.ToString(), DateTimeOffset.UtcNow, false)));

        Assert.Equal(ids.Length, repo.GetAll().Count);

        Parallel.ForEach(ids, id => Assert.True(repo.Remove(id)));

        Assert.Empty(repo.GetAll());
    }
}
