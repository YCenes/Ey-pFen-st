using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace EyupFenist.Infrastructure;

public sealed class TeacherDbContextFactory : IDesignTimeDbContextFactory<TeacherDbContext>
{
    public TeacherDbContext CreateDbContext(string[] args)
    {
        var connection = Environment.GetEnvironmentVariable("ConnectionStrings__Postgres")
            ?? "Host=localhost;Database=eyupfenist;Username=eyupfenist;Password=design-time-only";
        return new TeacherDbContext(new DbContextOptionsBuilder<TeacherDbContext>().UseNpgsql(connection).Options);
    }
}
