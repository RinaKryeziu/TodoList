using System.ComponentModel.DataAnnotations;

namespace api.ViewModels.Account;

public class RegisterUserWithRoleViewModel : RegisterUserViewModel
{
    [Required]
    [MaxLength(30)]
    public string Role { get; set; }
}
