using EyupFenist.Application;
using EyupFenist.Domain;
using Microsoft.EntityFrameworkCore;

namespace EyupFenist.Infrastructure;

public sealed class TeacherStore(TeacherDbContext db) : ITeacherStore
{
    public Task<List<Unit>> Units(CancellationToken ct) => db.Units.Include(x => x.Topics).ToListAsync(ct);
    public Task<Unit?> Unit(Guid id, CancellationToken ct) => db.Units.Include(x => x.Topics).FirstOrDefaultAsync(x => x.Id == id, ct);
    public Task<Topic?> Topic(Guid id, CancellationToken ct) => db.Topics.Include(x => x.Unit).FirstOrDefaultAsync(x => x.Id == id, ct);
    public Task<List<Student>> Students(CancellationToken ct) => db.Students.ToListAsync(ct);
    public Task<Student?> Student(Guid id, CancellationToken ct) => db.Students
        .Include(x => x.Assignments).ThenInclude(x => x.Answers)
        .Include(x => x.Assignments).ThenInclude(x => x.TestSheet).ThenInclude(x => x.Questions).ThenInclude(x => x.Topic).ThenInclude(x => x.Unit)
        .Include(x => x.Reports).AsSplitQuery().FirstOrDefaultAsync(x => x.Id == id, ct);
    public Task<List<TestSheet>> Tests(CancellationToken ct) => db.Tests
        .Include(x => x.Questions).ThenInclude(x => x.Topic).ThenInclude(x => x.Unit)
        .Include(x => x.Assignments).AsSplitQuery().ToListAsync(ct);
    public Task<TestSheet?> Test(Guid id, CancellationToken ct) => db.Tests
        .Include(x => x.Questions).ThenInclude(x => x.Topic).ThenInclude(x => x.Unit)
        .Include(x => x.Assignments).AsSplitQuery().FirstOrDefaultAsync(x => x.Id == id, ct);
    public Task<Assignment?> Assignment(Guid id, CancellationToken ct) => db.Assignments
        .Include(x => x.Answers)
        .Include(x => x.TestSheet).ThenInclude(x => x.Questions).ThenInclude(x => x.Topic).ThenInclude(x => x.Unit)
        .AsSplitQuery().FirstOrDefaultAsync(x => x.Id == id, ct);
    public Task<MonthlyReport?> Report(Guid studentId, int year, int month, CancellationToken ct) => db.Reports
        .FirstOrDefaultAsync(x => x.StudentId == studentId && x.Year == year && x.Month == month, ct);
    public void Add<T>(T entity) where T : class => db.Add(entity);
    public void Remove<T>(T entity) where T : class => db.Remove(entity);
    public Task Save(CancellationToken ct) => db.SaveChangesAsync(ct);
}
