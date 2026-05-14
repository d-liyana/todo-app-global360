using Microsoft.Extensions.Time.Testing;
using TodoApi.Repositories;
using TodoApi.Services;

namespace TodoApi.Tests.Services;

public class TodoServiceTests
{
    private static (TodoService service, FakeTimeProvider time) BuildService()
    {
        var time = new FakeTimeProvider(DateTimeOffset.Parse("2026-05-13T10:00:00Z"));
        var repo = new InMemoryTodoRepository();
        return (new TodoService(repo, time), time);
    }

    [Fact]
    public void Create_assigns_id_created_at_and_defaults_isDone_false()
    {
        var (service, time) = BuildService();

        var item = service.Create("buy milk");

        Assert.NotEqual(Guid.Empty, item.Id);
        Assert.Equal("buy milk", item.Title);
        Assert.Equal(time.GetUtcNow(), item.CreatedAt);
        Assert.False(item.IsDone);
    }

    [Fact]
    public void Create_trims_title()
    {
        var (service, _) = BuildService();

        var item = service.Create("   buy milk   ");

        Assert.Equal("buy milk", item.Title);
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    public void Create_throws_on_empty_or_whitespace_title(string title)
    {
        var (service, _) = BuildService();

        Assert.Throws<ArgumentException>(() => service.Create(title));
    }

    [Fact]
    public void GetAll_returns_items_newest_first()
    {
        var (service, time) = BuildService();

        var first = service.Create("first");
        time.Advance(TimeSpan.FromMinutes(1));
        var second = service.Create("second");

        Assert.Equal(new[] { second.Id, first.Id }, service.GetAll().Select(t => t.Id));
    }

    [Fact]
    public void SetDone_returns_updated_item_and_persists()
    {
        var (service, _) = BuildService();
        var created = service.Create("x");

        var updated = service.SetDone(created.Id, true);

        Assert.NotNull(updated);
        Assert.True(updated!.IsDone);
        Assert.True(service.GetAll().Single().IsDone);
    }

    [Fact]
    public void SetDone_returns_null_for_unknown_id()
    {
        var (service, _) = BuildService();

        Assert.Null(service.SetDone(Guid.NewGuid(), true));
    }

    [Fact]
    public void Delete_returns_true_when_present_and_false_otherwise()
    {
        var (service, _) = BuildService();
        var created = service.Create("x");

        Assert.True(service.Delete(created.Id));
        Assert.False(service.Delete(created.Id));
    }
}
