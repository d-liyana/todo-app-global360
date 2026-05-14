using System.ComponentModel.DataAnnotations;

namespace TodoApi.Models;

public sealed class CreateTodoRequest
{
    [Required(AllowEmptyStrings = false)]
    [StringLength(200, MinimumLength = 1)]
    public string Title { get; init; } = string.Empty;
}
