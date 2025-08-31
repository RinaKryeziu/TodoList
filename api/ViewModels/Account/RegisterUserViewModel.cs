using System.ComponentModel.DataAnnotations;

namespace api.ViewModels.Account;

public class RegisterUserViewModel
{
    [Required]
    public required string FirstName { get; set; }

    [Required]
    public required string LastName { get; set; }

    [Required]
    [EmailAddress]
    public required string Email { get; set; }
    public string Password { get; set; } = "";
}
