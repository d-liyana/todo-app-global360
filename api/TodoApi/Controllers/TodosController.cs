using Microsoft.AspNetCore.Mvc;
using TodoApi.Models;
using TodoApi.Services;

namespace TodoApi.Controllers;

[ApiController]
[Route("api/todos")]
public sealed class TodosController : ControllerBase
{
    private readonly ITodoService _service;

    public TodosController(ITodoService service)
    {
        _service = service;
    }

    [HttpGet]
    public ActionResult<IReadOnlyList<TodoItem>> GetAll() => Ok(_service.GetAll());

    [HttpPost]
    public ActionResult<TodoItem> Create([FromBody] CreateTodoRequest request)
    {
        var item = _service.Create(request.Title);
        return CreatedAtAction(nameof(GetAll), new { id = item.Id }, item);
    }

    [HttpPatch("{id:guid}")]
    public ActionResult<TodoItem> SetDone(Guid id, [FromBody] UpdateTodoRequest request)
    {
        var updated = _service.SetDone(id, request.IsDone!.Value);
        return updated is null ? NotFound() : Ok(updated);
    }

    [HttpDelete("{id:guid}")]
    public IActionResult Delete(Guid id) => _service.Delete(id) ? NoContent() : NotFound();
}
