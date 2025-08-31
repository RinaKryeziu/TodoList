using api.Data;
using api.Models;
using api.ViewModels.Todo;
using Ganss.Xss;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TodoController : ControllerBase
{
    private readonly HtmlSanitizer _htmlSanitizer = new();
    private readonly UserManager<User> _userManager;
    private readonly DataContext _context;
    public TodoController(UserManager<User> userManager, DataContext context)
    {
        _context = context;
        _userManager = userManager;

    }

    [Authorize]
    [HttpGet()]
    public async Task<ActionResult> List()
    {
        var user = await _userManager.FindByNameAsync(User.Identity.Name);

        var isAdmin = await _userManager.IsInRoleAsync(user, "Admin");
        List<TodoItem> todos;

        if (isAdmin)
        {
            todos = await _context.TodoItems
                .Include(t => t.User)
                .ToListAsync();
        }
        else
        {
            todos = await _context.TodoItems
                .Where(t => t.UserId == user.Id)
                .ToListAsync();
        }

        return Ok(todos);
    }

    [Authorize]
    [HttpPost()]
    public async Task<ActionResult> AddTodo([FromBody] TodoPostViewModel model)
    {

        if (!ModelState.IsValid)
        {
            return ValidationProblem();
        }

        model.Title = _htmlSanitizer.Sanitize(model.Title);

        if (model.Title.Trim().Length == 0)
        {
            return BadRequest("Titel måste anges");
        }

        ModelState.Clear();
        TryValidateModel(model);

        if (!ModelState.IsValid)
        {
            return ValidationProblem();
        }


        var user = await _userManager.FindByNameAsync(User.Identity.Name);

        var todo = new TodoItem
        {
            Title = model.Title,
            UserId = user.Id
        };

        _context.TodoItems.Add(todo);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(List), new { id = todo.Id }, todo);
    }

    [Authorize]
    [HttpPut("{id}")]
    public async Task<ActionResult> Update(int id, [FromBody] TodoUpdateViewModel model)
    {

        if (!ModelState.IsValid)
        {
            return ValidationProblem();
        }
        model.Title = _htmlSanitizer.Sanitize(model.Title);

        ModelState.Clear();
        TryValidateModel(model);

        if (!ModelState.IsValid)
        {
            return ValidationProblem();
        }

        var user = await _userManager.FindByNameAsync(User.Identity.Name);

        if (user == null)
        {
            return Unauthorized();
        }

        var todo = await _context.TodoItems
            .FirstOrDefaultAsync(t => t.Id == id && t.UserId == user.Id);

        if (todo == null)
        {
            return NotFound();
        }

        todo.Title = model.Title ?? todo.Title;
        todo.IsCompleted = model.IsCompleted;

        if (todo.IsCompleted)
        {
            _context.TodoItems.Remove(todo);
            await _context.SaveChangesAsync();
            return Ok($"Uppgiften {todo.Title} har markerats som klar och raderats");
        }

        _context.TodoItems.Update(todo);
        await _context.SaveChangesAsync();

        return Ok(todo);

    }

    [Authorize]
    [HttpDelete("{id}")]
    public async Task<ActionResult> DeleteTodo(int id)
    {
        var user = await _userManager.FindByNameAsync(User.Identity.Name);
        var isAdmin = await _userManager.IsInRoleAsync(user, "Admin");

        TodoItem todo;

        if (isAdmin)
        {
            todo = await _context.TodoItems.FirstOrDefaultAsync(t => t.Id == id);
        }
        else
        {
            todo = await _context.TodoItems.FirstOrDefaultAsync(t => t.Id == id && t.UserId == user.Id);
        }

        if (todo == null) return NotFound();
        _context.TodoItems.Remove(todo);
        await _context.SaveChangesAsync();

        return NoContent();
    }

}
