namespace api.Models;

public class TodoItem
{
    public int Id { get; set; }
    public string Title { get; set; }
    public DateTime Date { get; set; } = DateTime.Now;
    public bool IsCompleted { get; set; } = false;
    public string UserId { get; set; }
    public User User { get; set; }
}
