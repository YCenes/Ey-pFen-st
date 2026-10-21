using EyupFenist.Domain;

namespace EyupFenist.Application;

public sealed class TeacherService(ITeacherStore store, TimeProvider clock)
{
    static readonly TimeZoneInfo TeacherTimeZone = TimeZoneInfo.FindSystemTimeZoneById("Europe/Istanbul");
    static string Name(string? value, int max = 120) =>
        !string.IsNullOrWhiteSpace(value) && value.Trim().Length <= max ? value.Trim() : throw new RuleException("Geçerli bir ad girin.");
    static int Grade(int grade) => grade is >= 5 and <= 8 ? grade : throw new RuleException("Sınıf 5 ile 8 arasında olmalıdır.");
    static string Choice(string? value) => value is "A" or "B" or "C" or "D" ? value : throw new RuleException("Şık A, B, C veya D olmalıdır.");
    static UnitView View(Unit u) => new(u.Id, u.Grade, u.Name, u.SortOrder, u.Archived,
        u.Topics.OrderBy(t => t.SortOrder).ThenBy(t => t.Name).Select(t => new TopicView(t.Id, t.Name, t.SortOrder, t.Archived)).ToList());
    static StudentView View(Student s) => new(s.Id, s.Name, s.Grade, s.Archived);
    static TestView View(TestSheet t) => new(t.Id, t.Name,
        t.Questions.OrderBy(q => q.Position).Select(q => new QuestionView(q.Id, q.Position, q.TopicId,
            q.Topic.Name, q.Topic.Unit.Grade, q.Topic.Unit.Name, q.CorrectAnswer)).ToList(), t.Assignments.Count);

    public async Task<List<UnitView>> Units(CancellationToken ct) => (await store.Units(ct))
        .OrderBy(u => u.Grade).ThenBy(u => u.SortOrder).ThenBy(u => u.Name).Select(View).ToList();

    public async Task<UnitView> AddUnit(UnitInput input, CancellationToken ct)
    {
        var unit = new Unit { Grade = Grade(input.Grade), Name = Name(input.Name), SortOrder = input.SortOrder };
        store.Add(unit); await store.Save(ct); return View(unit);
    }

    public async Task<UnitView> UpdateUnit(Guid id, UnitInput input, CancellationToken ct)
    {
        var unit = await store.Unit(id, ct) ?? throw new RuleException("Ünite bulunamadı.");
        if (unit.Grade != Grade(input.Grade) && unit.Topics.Count > 0)
            throw new RuleException("Konuları olan ünitenin sınıfı değiştirilemez.");
        unit.Grade = input.Grade; unit.Name = Name(input.Name); unit.SortOrder = input.SortOrder;
        await store.Save(ct); return View(unit);
    }

    public async Task<UnitView> ArchiveUnit(Guid id, bool archived, CancellationToken ct)
    {
        var unit = await store.Unit(id, ct) ?? throw new RuleException("Ünite bulunamadı.");
        unit.Archived = archived; await store.Save(ct); return View(unit);
    }

    public async Task<TopicView> AddTopic(Guid unitId, TopicInput input, CancellationToken ct)
    {
        var unit = await store.Unit(unitId, ct) ?? throw new RuleException("Ünite bulunamadı.");
        if (unit.Archived) throw new RuleException("Arşivlenmiş üniteye konu eklenemez.");
        var topic = new Topic { UnitId = unitId, Name = Name(input.Name), SortOrder = input.SortOrder };
        store.Add(topic); await store.Save(ct); return new(topic.Id, topic.Name, topic.SortOrder, topic.Archived);
    }

    public async Task<TopicView> UpdateTopic(Guid id, TopicInput input, CancellationToken ct)
    {
        var topic = await store.Topic(id, ct) ?? throw new RuleException("Konu bulunamadı.");
        topic.Name = Name(input.Name); topic.SortOrder = input.SortOrder;
        await store.Save(ct); return new(topic.Id, topic.Name, topic.SortOrder, topic.Archived);
    }

    public async Task<TopicView> ArchiveTopic(Guid id, bool archived, CancellationToken ct)
    {
        var topic = await store.Topic(id, ct) ?? throw new RuleException("Konu bulunamadı.");
        if (!archived && topic.Unit.Archived) throw new RuleException("Arşivlenmiş ünitenin konusu açılamaz.");
        topic.Archived = archived; await store.Save(ct); return new(topic.Id, topic.Name, topic.SortOrder, topic.Archived);
    }

    public async Task<List<StudentView>> Students(CancellationToken ct) => (await store.Students(ct))
        .OrderBy(s => s.Archived).ThenBy(s => s.Name).Select(View).ToList();

    public async Task<StudentView> AddStudent(StudentInput input, CancellationToken ct)
    {
        var student = new Student { Name = Name(input.Name), Grade = Grade(input.Grade) };
        store.Add(student); await store.Save(ct); return View(student);
    }

    public async Task<StudentView> UpdateStudent(Guid id, StudentInput input, CancellationToken ct)
    {
        var student = await store.Student(id, ct) ?? throw new RuleException("Öğrenci bulunamadı.");
        student.Name = Name(input.Name); student.Grade = Grade(input.Grade);
        await store.Save(ct); return View(student);
    }

    public async Task<StudentView> ArchiveStudent(Guid id, bool archived, CancellationToken ct)
    {
        var student = await store.Student(id, ct) ?? throw new RuleException("Öğrenci bulunamadı.");
        student.Archived = archived; await store.Save(ct); return View(student);
    }

    public async Task DeleteStudent(Guid id, CancellationToken ct)
    {
        var student = await store.Student(id, ct) ?? throw new RuleException("Öğrenci bulunamadı.");
        store.Remove(student); await store.Save(ct);
    }

    public async Task<List<TestView>> Tests(CancellationToken ct) => (await store.Tests(ct))
        .OrderBy(t => t.Name).Select(View).ToList();

    public async Task<TestView> AddTest(TestInput input, CancellationToken ct)
    {
        var questions = await BuildQuestions(input.Questions, ct);
        var test = new TestSheet { Name = Name(input.Name), Questions = questions };
        store.Add(test); await store.Save(ct);
        return View(await store.Test(test.Id, ct) ?? test);
    }

    public async Task<TestView> UpdateTest(Guid id, TestInput input, CancellationToken ct)
    {
        var test = await store.Test(id, ct) ?? throw new RuleException("Test bulunamadı.");
        var candidates = await BuildQuestions(input.Questions, ct, test.Questions.Select(q => q.TopicId).ToHashSet());
        if (test.Assignments.Count > 0 && candidates.Count != test.Questions.Count)
            throw new RuleException("Atanmış testin soru sayısı değiştirilemez.");
        test.Name = Name(input.Name);
        // Keep existing question IDs so any recorded answers remain attached.
        var existing = test.Questions.OrderBy(q => q.Position).ToList();
        for (var i = 0; i < Math.Min(existing.Count, candidates.Count); i++)
        {
            existing[i].TopicId = candidates[i].TopicId;
            existing[i].Topic = await store.Topic(candidates[i].TopicId, ct) ?? throw new RuleException("Konu bulunamadı.");
            existing[i].CorrectAnswer = candidates[i].CorrectAnswer;
        }
        for (var i = candidates.Count; i < existing.Count; i++)
        {
            test.Questions.Remove(existing[i]);
            store.Remove(existing[i]);
        }
        for (var i = existing.Count; i < candidates.Count; i++)
        {
            var question = candidates[i];
            question.TestSheetId = test.Id;
            question.Topic = await store.Topic(question.TopicId, ct) ?? throw new RuleException("Konu bulunamadı.");
            store.Add(question);
        }
        await store.Save(ct); return View(await store.Test(id, ct) ?? test);
    }

    async Task<List<TestQuestion>> BuildQuestions(List<QuestionInput>? input, CancellationToken ct, HashSet<Guid>? existingTopics = null)
    {
        if (input is null || input.Count is < 1 or > 200) throw new RuleException("Test 1 ile 200 soru içermelidir.");
        var result = new List<TestQuestion>();
        for (var i = 0; i < input.Count; i++)
        {
            var topic = await store.Topic(input[i].TopicId, ct) ?? throw new RuleException($"{i + 1}. sorunun konusu bulunamadı.");
            if ((topic.Archived || topic.Unit.Archived) && existingTopics?.Contains(topic.Id) != true)
                throw new RuleException($"{i + 1}. sorunun konusu arşivlenmiş.");
            result.Add(new TestQuestion { Position = i + 1, TopicId = topic.Id, CorrectAnswer = Choice(input[i].CorrectAnswer) });
        }
        return result;
    }

    public async Task<AssignmentView> Assign(AssignInput input, CancellationToken ct)
    {
        var student = await store.Student(input.StudentId, ct) ?? throw new RuleException("Öğrenci bulunamadı.");
        var test = await store.Test(input.TestId, ct) ?? throw new RuleException("Test bulunamadı.");
        if (student.Archived) throw new RuleException("Arşivlenmiş öğrenciye test atanamaz.");
        var assignment = new Assignment { StudentId = student.Id, TestSheetId = test.Id, StudentGrade = student.Grade,
            AssignedAt = clock.GetUtcNow(), TestSheet = test, Student = student };
        store.Add(assignment); await store.Save(ct); return View(assignment);
    }

    public async Task<AssignmentView> SaveAnswers(Guid id, AnswersInput input, CancellationToken ct)
    {
        var assignment = await store.Assignment(id, ct) ?? throw new RuleException("Atama bulunamadı.");
        var questions = assignment.TestSheet.Questions.OrderBy(q => q.Position).ToList();
        if (input.Answers is null || input.Answers.Count != questions.Count) throw new RuleException("Tüm sorular için cevap veya boş seçin.");
        for (var i = 0; i < questions.Count; i++)
        {
            var choice = string.IsNullOrWhiteSpace(input.Answers[i]) ? null : Choice(input.Answers[i]);
            var answer = assignment.Answers.FirstOrDefault(a => a.TestQuestionId == questions[i].Id);
            if (answer is null)
            {
                answer = new StudentAnswer { AssignmentId = assignment.Id, TestQuestionId = questions[i].Id, Choice = choice };
                store.Add(answer);
                assignment.Answers.Add(answer);
            }
            else answer.Choice = choice;
        }
        assignment.CompletedAt ??= clock.GetUtcNow();
        await store.Save(ct); return View(assignment);
    }

    public async Task<AssignmentView> Assignment(Guid id, CancellationToken ct) => View(
        await store.Assignment(id, ct) ?? throw new RuleException("Atama bulunamadı."));

    public async Task<List<AssignmentView>> StudentAssignments(Guid studentId, CancellationToken ct)
    {
        var student = await store.Student(studentId, ct) ?? throw new RuleException("Öğrenci bulunamadı.");
        return student.Assignments.OrderByDescending(a => a.AssignedAt).Select(View).ToList();
    }

    static AssignmentView View(Assignment a)
    {
        var answers = a.TestSheet.Questions.OrderBy(q => q.Position).Select(q =>
        {
            var choice = a.Answers.FirstOrDefault(x => x.TestQuestionId == q.Id)?.Choice;
            var status = a.CompletedAt is null ? "pending" : choice is null ? "blank" : choice == q.CorrectAnswer ? "correct" : "wrong";
            return new AnswerView(q.Id, q.Position, q.TopicId, choice, q.CorrectAnswer, status, q.Topic.Name, q.Topic.Unit.Name, q.Topic.Unit.Grade);
        }).ToList();
        return new(a.Id, a.StudentId, a.TestSheetId, a.TestSheet.Name, a.AssignedAt, a.CompletedAt, a.StudentGrade,
            answers.Count(x => x.Status == "correct"), answers.Count(x => x.Status == "wrong"),
            answers.Count(x => x.Status == "blank"), answers);
    }

    public async Task<ReportView> Report(Guid studentId, int year, int month, CancellationToken ct)
    {
        if (year is < 2020 or > 2100 || month is < 1 or > 12) throw new RuleException("Geçerli bir ay seçin.");
        var student = await store.Student(studentId, ct) ?? throw new RuleException("Öğrenci bulunamadı.");
        var saved = await store.Report(studentId, year, month, ct);
        var assignments = student.Assignments.Where(a =>
        {
            var assigned = TimeZoneInfo.ConvertTime(a.AssignedAt, TeacherTimeZone);
            return assigned.Year == year && assigned.Month == month;
        })
            .OrderBy(a => a.AssignedAt).Select(View).ToList();
        var completed = assignments.Where(a => a.CompletedAt is not null).ToList();
        var answers = completed.SelectMany(a => a.Answers).ToList();
        var topics = answers.GroupBy(a => new { a.TopicId, a.TopicName, a.UnitName, a.Grade })
            .Select(g => new TopicResult(g.Key.TopicName, g.Key.UnitName, g.Key.Grade,
                g.Count(x => x.Status == "correct"), g.Count(x => x.Status == "wrong"), g.Count(x => x.Status == "blank")))
            .OrderBy(t => t.Grade).ThenBy(t => t.Unit).ThenBy(t => t.Topic).ToList();
        var correct = answers.Count(a => a.Status == "correct");
        var wrong = answers.Count(a => a.Status == "wrong");
        var blank = answers.Count(a => a.Status == "blank");
        var pending = assignments.Count - completed.Count;
        var summary = completed.Count == 0
            ? $"Bu ay {assignments.Count} test verildi. {pending} testin sonucu bekleniyor."
            : $"Bu ay verilen {assignments.Count} testin {completed.Count} tanesi değerlendirildi. {correct} doğru, {wrong} yanlış ve {blank} boş cevap kaydedildi."
              + (pending > 0 ? $" {pending} testin sonucu bekleniyor." : "");
        return new(student.Id, student.Name, student.Grade, year, month, saved?.Evaluation ?? "", saved?.Goals ?? "",
            correct, wrong, blank, assignments, topics, summary, clock.GetUtcNow());
    }

    public async Task<ReportView> SaveReport(Guid studentId, int year, int month, ReportInput input, CancellationToken ct)
    {
        _ = await Report(studentId, year, month, ct);
        if ((input.Evaluation?.Length ?? 0) > 5000 || (input.Goals?.Length ?? 0) > 5000)
            throw new RuleException("Rapor metni çok uzun.");
        var saved = await store.Report(studentId, year, month, ct);
        if (saved is null) store.Add(new MonthlyReport { StudentId = studentId, Year = year, Month = month,
            Evaluation = input.Evaluation?.Trim() ?? "", Goals = input.Goals?.Trim() ?? "" });
        else { saved.Evaluation = input.Evaluation?.Trim() ?? ""; saved.Goals = input.Goals?.Trim() ?? ""; }
        await store.Save(ct); return await Report(studentId, year, month, ct);
    }
}
