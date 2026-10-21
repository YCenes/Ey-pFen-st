using EyupFenist.Application;

namespace EyupFenist.Api;

public static class TeacherEndpoints
{
    public static void MapTeacherEndpoints(this WebApplication app)
    {
        var api = app.MapGroup("/api/teacher").RequireAuthorization();
        api.MapGet("/units", (TeacherService s, CancellationToken ct) => s.Units(ct));
        api.MapPost("/units", (UnitInput x, TeacherService s, CancellationToken ct) => s.AddUnit(x, ct));
        api.MapPut("/units/{id:guid}", (Guid id, UnitInput x, TeacherService s, CancellationToken ct) => s.UpdateUnit(id, x, ct));
        api.MapPost("/units/{id:guid}/archive", (Guid id, TeacherService s, CancellationToken ct) => s.ArchiveUnit(id, true, ct));
        api.MapPost("/units/{id:guid}/restore", (Guid id, TeacherService s, CancellationToken ct) => s.ArchiveUnit(id, false, ct));
        api.MapPost("/units/{id:guid}/topics", (Guid id, TopicInput x, TeacherService s, CancellationToken ct) => s.AddTopic(id, x, ct));
        api.MapPut("/topics/{id:guid}", (Guid id, TopicInput x, TeacherService s, CancellationToken ct) => s.UpdateTopic(id, x, ct));
        api.MapPost("/topics/{id:guid}/archive", (Guid id, TeacherService s, CancellationToken ct) => s.ArchiveTopic(id, true, ct));
        api.MapPost("/topics/{id:guid}/restore", (Guid id, TeacherService s, CancellationToken ct) => s.ArchiveTopic(id, false, ct));

        api.MapGet("/students", (TeacherService s, CancellationToken ct) => s.Students(ct));
        api.MapPost("/students", (StudentInput x, TeacherService s, CancellationToken ct) => s.AddStudent(x, ct));
        api.MapPut("/students/{id:guid}", (Guid id, StudentInput x, TeacherService s, CancellationToken ct) => s.UpdateStudent(id, x, ct));
        api.MapPost("/students/{id:guid}/archive", (Guid id, TeacherService s, CancellationToken ct) => s.ArchiveStudent(id, true, ct));
        api.MapPost("/students/{id:guid}/restore", (Guid id, TeacherService s, CancellationToken ct) => s.ArchiveStudent(id, false, ct));
        api.MapDelete("/students/{id:guid}", async (Guid id, TeacherService s, CancellationToken ct) =>
        { await s.DeleteStudent(id, ct); return Results.NoContent(); });
        api.MapGet("/students/{id:guid}/assignments", (Guid id, TeacherService s, CancellationToken ct) => s.StudentAssignments(id, ct));

        api.MapGet("/tests", (TeacherService s, CancellationToken ct) => s.Tests(ct));
        api.MapPost("/tests", (TestInput x, TeacherService s, CancellationToken ct) => s.AddTest(x, ct));
        api.MapPut("/tests/{id:guid}", (Guid id, TestInput x, TeacherService s, CancellationToken ct) => s.UpdateTest(id, x, ct));
        api.MapPost("/assignments", (AssignInput x, TeacherService s, CancellationToken ct) => s.Assign(x, ct));
        api.MapGet("/assignments/{id:guid}", (Guid id, TeacherService s, CancellationToken ct) => s.Assignment(id, ct));
        api.MapPut("/assignments/{id:guid}/answers", (Guid id, AnswersInput x, TeacherService s, CancellationToken ct) => s.SaveAnswers(id, x, ct));

        api.MapGet("/students/{id:guid}/reports/{year:int}/{month:int}", (Guid id, int year, int month, TeacherService s, CancellationToken ct) => s.Report(id, year, month, ct));
        api.MapPut("/students/{id:guid}/reports/{year:int}/{month:int}", (Guid id, int year, int month, ReportInput x, TeacherService s, CancellationToken ct) => s.SaveReport(id, year, month, x, ct));
        api.MapGet("/students/{id:guid}/reports/{year:int}/{month:int}/pdf", async (Guid id, int year, int month,
            TeacherService s, CancellationToken ct) =>
        {
            var report = await s.Report(id, year, month, ct);
            return Results.File(ReportPdf.Create(report), "application/pdf", $"gelisim-raporu-{year}-{month:00}.pdf");
        });
    }
}
