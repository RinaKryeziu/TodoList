using System.ComponentModel.DataAnnotations;

namespace api.ViewModels.Todo;

public class TodoPostViewModel
{
    [Required]
    [MaxLength(20, ErrorMessage = "Titel får endast vara 20 tecken")]
    public required string Title { get; set; }

}
