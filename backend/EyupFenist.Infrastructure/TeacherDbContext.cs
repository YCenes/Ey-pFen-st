using EyupFenist.Domain;
using Microsoft.EntityFrameworkCore;

namespace EyupFenist.Infrastructure;

public sealed class TeacherDbContext(DbContextOptions<TeacherDbContext> options) : DbContext(options)
{
    public DbSet<Unit> Units => Set<Unit>();
    public DbSet<Topic> Topics => Set<Topic>();
    public DbSet<Student> Students => Set<Student>();
    public DbSet<TestSheet> Tests => Set<TestSheet>();
    public DbSet<TestQuestion> Questions => Set<TestQuestion>();
    public DbSet<Assignment> Assignments => Set<Assignment>();
    public DbSet<StudentAnswer> Answers => Set<StudentAnswer>();
    public DbSet<MonthlyReport> Reports => Set<MonthlyReport>();
    public DbSet<TeacherAccount> Accounts => Set<TeacherAccount>();

    protected override void OnModelCreating(ModelBuilder model)
    {
        model.Entity<Unit>(b => { b.Property(x => x.Name).HasMaxLength(120); b.HasIndex(x => new { x.Grade, x.SortOrder }); });
        model.Entity<Topic>(b => { b.Property(x => x.Name).HasMaxLength(120); b.HasIndex(x => new { x.UnitId, x.SortOrder }); });
        model.Entity<Student>(b => b.Property(x => x.Name).HasMaxLength(120));
        model.Entity<TestSheet>(b => b.Property(x => x.Name).HasMaxLength(120));
        model.Entity<TestQuestion>(b =>
        {
            b.Property(x => x.CorrectAnswer).HasMaxLength(1);
            b.HasIndex(x => new { x.TestSheetId, x.Position }).IsUnique();
            b.HasOne(x => x.Topic).WithMany().HasForeignKey(x => x.TopicId).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<Assignment>(b =>
        {
            b.HasOne(x => x.Student).WithMany(x => x.Assignments).HasForeignKey(x => x.StudentId).OnDelete(DeleteBehavior.Cascade);
            b.HasOne(x => x.TestSheet).WithMany(x => x.Assignments).HasForeignKey(x => x.TestSheetId).OnDelete(DeleteBehavior.Restrict);
            b.HasIndex(x => new { x.StudentId, x.AssignedAt });
        });
        model.Entity<StudentAnswer>(b =>
        {
            b.Property(x => x.Choice).HasMaxLength(1);
            b.HasIndex(x => new { x.AssignmentId, x.TestQuestionId }).IsUnique();
            b.HasOne(x => x.TestQuestion).WithMany().HasForeignKey(x => x.TestQuestionId).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<MonthlyReport>(b =>
        {
            b.HasOne(x => x.Student).WithMany(x => x.Reports).HasForeignKey(x => x.StudentId).OnDelete(DeleteBehavior.Cascade);
            b.HasIndex(x => new { x.StudentId, x.Year, x.Month }).IsUnique();
            b.Property(x => x.Evaluation).HasMaxLength(5000);
            b.Property(x => x.Goals).HasMaxLength(5000);
        });
        model.Entity<TeacherAccount>(b =>
        {
            b.Property(x => x.Username).HasMaxLength(120);
            b.Property(x => x.PasswordHash).HasMaxLength(500);
            b.HasIndex(x => x.Username).IsUnique();
        });
    }
}
