using api.Models;
using api.ViewModels.Account;
using Ganss.Xss;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AccountsController(SignInManager<User> signInManager, UserManager<User> userManager, RoleManager<IdentityRole> roleManager) : ControllerBase
{
    private readonly HtmlSanitizer _htmlSanitizer = new();
    private readonly UserManager<User> _userManager = userManager;
    private readonly RoleManager<IdentityRole> _roleManager = roleManager;

    [HttpPost("logout")]
    public async Task<ActionResult> Logout()
    {
        await signInManager.SignOutAsync();
        return NoContent();
    }

    [HttpPost("register")]
    public async Task<ActionResult> RegisterUser(RegisterUserViewModel model)
    {
        if (!ModelState.IsValid) return ValidationProblem();

        model.Email = _htmlSanitizer.Sanitize(model.Email);
        model.FirstName = _htmlSanitizer.Sanitize(model.FirstName);
        model.LastName = _htmlSanitizer.Sanitize(model.LastName);

        ModelState.Clear();
        TryValidateModel(model);

        if (!ModelState.IsValid) return ValidationProblem();

        var user = new User
        {
            UserName = model.Email,
            FirstName = model.FirstName,
            LastName = model.LastName,
            Email = model.Email
        };

        var result = await signInManager.UserManager.CreateAsync(user, model.Password);

        if (result.Succeeded) return Ok();

        foreach (var error in result.Errors)
        {
            ModelState.AddModelError(error.Code, error.Description);
        }

        return ValidationProblem();
    }

    [HttpPost("registerwithrole")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult> CreateUserWithRole(RegisterUserWithRoleViewModel model)
    {
        if (!ModelState.IsValid) return ValidationProblem();

        var user = new User
        {
            UserName = model.Email,
            Email = model.Email,
            FirstName = model.FirstName,
            LastName = model.LastName
        };
        var result = await _userManager.CreateAsync(user, model.Password);

        if (!result.Succeeded)
        {
            foreach (var error in result.Errors)
            {
                ModelState.AddModelError(error.Code, error.Description);
            }
            return ValidationProblem();
        }
        if (!await _roleManager.RoleExistsAsync(model.Role))
        {
            await _roleManager.CreateAsync(new IdentityRole(model.Role));

        }
        await _userManager.AddToRoleAsync(user, model.Role);

        return Ok();
    }





}
