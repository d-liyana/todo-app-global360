using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Mvc.Testing;
using TodoApi.Models;

namespace TodoApi.Tests.Controllers;

public class TodosControllerTests : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly WebApplicationFactory<Program> _factory;

    public TodosControllerTests(WebApplicationFactory<Program> factory)
    {
        _factory = factory.WithWebHostBuilder(_ => { });
    }

    private HttpClient NewClient() => _factory.WithWebHostBuilder(_ => { }).CreateClient();

    [Fact]
    public async Task Get_returns_empty_list_on_fresh_app()
    {
        var client = NewClient();

        var todos = await client.GetFromJsonAsync<List<TodoItem>>("/api/todos");

        Assert.NotNull(todos);
        Assert.Empty(todos);
    }

    [Fact]
    public async Task Post_creates_item_with_isDone_false_and_get_lists_it()
    {
        var client = NewClient();

        var post = await client.PostAsJsonAsync("/api/todos", new CreateTodoRequest { Title = "buy milk" });
        Assert.Equal(HttpStatusCode.Created, post.StatusCode);
        var created = await post.Content.ReadFromJsonAsync<TodoItem>();
        Assert.NotNull(created);
        Assert.Equal("buy milk", created!.Title);
        Assert.False(created.IsDone);
        Assert.NotNull(post.Headers.Location);

        var todos = await client.GetFromJsonAsync<List<TodoItem>>("/api/todos");
        Assert.Single(todos!);
        Assert.Equal(created.Id, todos![0].Id);
    }

    [Theory]
    [InlineData("")]
    [InlineData("    ")]
    public async Task Post_returns_400_on_invalid_title(string title)
    {
        var client = NewClient();

        var response = await client.PostAsJsonAsync("/api/todos", new CreateTodoRequest { Title = title });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Patch_toggles_isDone_and_returns_updated_item()
    {
        var client = NewClient();
        var created = await (await client.PostAsJsonAsync(
            "/api/todos", new CreateTodoRequest { Title = "buy milk" }))
            .Content.ReadFromJsonAsync<TodoItem>();

        var patch = await client.PatchAsJsonAsync(
            $"/api/todos/{created!.Id}", new UpdateTodoRequest { IsDone = true });

        Assert.Equal(HttpStatusCode.OK, patch.StatusCode);
        var updated = await patch.Content.ReadFromJsonAsync<TodoItem>();
        Assert.True(updated!.IsDone);
        Assert.Equal(created.Id, updated.Id);
    }

    [Fact]
    public async Task Patch_returns_404_for_unknown_id()
    {
        var client = NewClient();

        var response = await client.PatchAsJsonAsync(
            $"/api/todos/{Guid.NewGuid()}", new UpdateTodoRequest { IsDone = true });

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Patch_returns_400_when_isDone_missing()
    {
        var client = NewClient();

        var response = await client.PatchAsJsonAsync($"/api/todos/{Guid.NewGuid()}", new { });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Delete_removes_item_and_returns_204_then_404()
    {
        var client = NewClient();
        var created = await (await client.PostAsJsonAsync(
            "/api/todos", new CreateTodoRequest { Title = "delete me" }))
            .Content.ReadFromJsonAsync<TodoItem>();

        var first = await client.DeleteAsync($"/api/todos/{created!.Id}");
        Assert.Equal(HttpStatusCode.NoContent, first.StatusCode);

        var second = await client.DeleteAsync($"/api/todos/{created.Id}");
        Assert.Equal(HttpStatusCode.NotFound, second.StatusCode);
    }

    [Fact]
    public async Task Delete_returns_404_for_unknown_id()
    {
        var client = NewClient();

        var response = await client.DeleteAsync($"/api/todos/{Guid.NewGuid()}");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
}
