using EyupFenist.Application;
using EyupFenist.Api;
using EyupFenist.Infrastructure;
using Microsoft.EntityFrameworkCore;
using QuestPDF.Infrastructure;

namespace EyupFenist.Tests;

public sealed class TeacherFlowTests
{
    sealed class Clock(DateTimeOffset now) : TimeProvider
    {
        public DateTimeOffset Now { get; set; } = now;
        public override DateTimeOffset GetUtcNow() => Now;
    }

    [Fact]
    public async Task Late_answers_and_key_correction_update_assignment_month_report()
    {
        await using var db = new TeacherDbContext(new DbContextOptionsBuilder<TeacherDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);
        var clock = new Clock(new DateTimeOffset(2026, 9, 15, 10, 0, 0, TimeSpan.Zero));
        var service = new TeacherService(new TeacherStore(db), clock);
        var unit = await service.AddUnit(new UnitInput(5, "Canlılar", 1), default);
        var topic = await service.AddTopic(unit.Id, new TopicInput("Hücre", 1), default);
        var student = await service.AddStudent(new StudentInput("Deniz", 5), default);
        var test = await service.AddTest(new TestInput("Tekrar", [new(topic.Id, "A"), new(topic.Id, "B")]), default);
        var first = await service.Assign(new AssignInput(student.Id, test.Id), default);
        var second = await service.Assign(new AssignInput(student.Id, test.Id), default);
        Assert.NotEqual(first.Id, second.Id);
        Assert.Contains("bekleniyor", (await service.Report(student.Id, 2026, 9, default)).Summary);

        clock.Now = new DateTimeOffset(2026, 10, 2, 9, 0, 0, TimeSpan.Zero);
        var answered = await service.SaveAnswers(first.Id, new AnswersInput(["A", null]), default);
        Assert.Equal(clock.Now, answered.CompletedAt);
        var september = await service.Report(student.Id, 2026, 9, default);
        Assert.Equal((1, 0, 1), (september.Correct, september.Wrong, september.Blank));
        Assert.Empty((await service.Report(student.Id, 2026, 10, default)).Assignments);

        await service.UpdateTest(test.Id, new TestInput("Tekrar", [new(topic.Id, "C"), new(topic.Id, "B")]), default);
        september = await service.Report(student.Id, 2026, 9, default);
        Assert.Equal((0, 1, 1), (september.Correct, september.Wrong, september.Blank));
        Assert.Single(september.Topics);
        Assert.Equal(1, september.Topics[0].Wrong);

        clock.Now = new DateTimeOffset(2026, 10, 4, 9, 0, 0, TimeSpan.Zero);
        var correctedAnswers = await service.SaveAnswers(first.Id, new AnswersInput(["C", "B"]), default);
        Assert.Equal(answered.CompletedAt, correctedAnswers.CompletedAt);
        september = await service.Report(student.Id, 2026, 9, default);
        Assert.Equal((2, 0, 0), (september.Correct, september.Wrong, september.Blank));
    }

    [Fact]
    public async Task Unassigned_test_can_change_question_count()
    {
        await using var db = new TeacherDbContext(new DbContextOptionsBuilder<TeacherDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);
        var service = new TeacherService(new TeacherStore(db), new Clock(DateTimeOffset.UtcNow));
        var unit = await service.AddUnit(new UnitInput(5, "Canlılar", 1), default);
        var topic = await service.AddTopic(unit.Id, new TopicInput("Hücre", 1), default);
        var test = await service.AddTest(new TestInput("Taslak", [new(topic.Id, "A"), new(topic.Id, "B")]), default);

        var expanded = await service.UpdateTest(test.Id, new TestInput("Taslak", [
            new(topic.Id, "C"), new(topic.Id, "D"), new(topic.Id, "A")]), default);
        Assert.Equal(["C", "D", "A"], expanded.Questions.Select(q => q.CorrectAnswer));
        var shortened = await service.UpdateTest(test.Id, new TestInput("Taslak", [new(topic.Id, "B")]), default);
        Assert.Equal("B", Assert.Single(shortened.Questions).CorrectAnswer);
    }

    [Fact]
    public async Task Assignment_month_uses_teacher_local_date_at_month_boundary()
    {
        await using var db = new TeacherDbContext(new DbContextOptionsBuilder<TeacherDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);
        var clock = new Clock(new DateTimeOffset(2026, 9, 30, 22, 30, 0, TimeSpan.Zero));
        var service = new TeacherService(new TeacherStore(db), clock);
        var unit = await service.AddUnit(new UnitInput(5, "Canlılar", 1), default);
        var topic = await service.AddTopic(unit.Id, new TopicInput("Hücre", 1), default);
        var student = await service.AddStudent(new StudentInput("Deniz", 5), default);
        var test = await service.AddTest(new TestInput("Tekrar", [new(topic.Id, "A")]), default);
        await service.Assign(new AssignInput(student.Id, test.Id), default);

        Assert.Empty((await service.Report(student.Id, 2026, 9, default)).Assignments);
        Assert.Single((await service.Report(student.Id, 2026, 10, default)).Assignments);
    }

    [Fact]
    public async Task Archive_and_restore_preserve_student_results_and_grade_at_assignment()
    {
        await using var db = new TeacherDbContext(new DbContextOptionsBuilder<TeacherDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);
        var service = new TeacherService(new TeacherStore(db), new Clock(DateTimeOffset.UtcNow));
        var unit = await service.AddUnit(new UnitInput(6, "Kuvvet", 1), default);
        var topic = await service.AddTopic(unit.Id, new TopicInput("Hareket", 1), default);
        var student = await service.AddStudent(new StudentInput("Ece", 6), default);
        var test = await service.AddTest(new TestInput("Deneme", [new(topic.Id, "D")]), default);
        var assignment = await service.Assign(new AssignInput(student.Id, test.Id), default);
        await service.SaveAnswers(assignment.Id, new AnswersInput(["D"]), default);
        await service.ArchiveStudent(student.Id, true, default);
        await service.ArchiveTopic(topic.Id, true, default);
        await service.ArchiveUnit(unit.Id, true, default);
        await service.UpdateStudent(student.Id, new StudentInput("Ece", 7), default);
        Assert.Equal(6, (await service.StudentAssignments(student.Id, default)).Single().StudentGrade);
        await service.ArchiveStudent(student.Id, false, default);
        Assert.False((await service.Students(default)).Single().Archived);
        Assert.Equal(1, (await service.StudentAssignments(student.Id, default)).Single().Correct);
    }

    [Fact]
    public void Monthly_report_generates_readable_pdf()
    {
        QuestPDF.Settings.License = LicenseType.Community;
        var report = new ReportView(Guid.NewGuid(), "Öğrenci Adı", 7, 2026, 9,
            "Konulara düzenli katılım gösterdi. İlerleme gözleniyor.", "Yeni ayda tekrar soruları çözülecek.",
            8, 2, 1,
            [new AssignmentView(Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), "Karma tekrar",
                new DateTimeOffset(2026, 9, 5, 9, 0, 0, TimeSpan.Zero),
                new DateTimeOffset(2026, 9, 8, 9, 0, 0, TimeSpan.Zero), 7, 8, 2, 1, [])],
            [new TopicResult("Hücre ve Bölünmeler", "Canlılar", 7, 8, 2, 1)],
            "Bu ay verilen 1 test değerlendirildi. 8 doğru, 2 yanlış ve 1 boş cevap kaydedildi.",
            new DateTimeOffset(2026, 10, 1, 9, 0, 0, TimeSpan.Zero));
        var pdf = ReportPdf.Create(report);
        Assert.Equal("%PDF", System.Text.Encoding.ASCII.GetString(pdf.AsSpan(0, 4)));
        Assert.True(pdf.Length > 1000);
    }
}
