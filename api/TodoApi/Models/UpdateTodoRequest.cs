using System.ComponentModel.DataAnnotations;

namespace TodoApi.Models;

public sealed class UpdateTodoRequest
{
    [Required]
    public bool? IsDone { get; init; }
}
