using EyupFenist.Domain;

namespace EyupFenist.Application;

public interface ITeacherStore
{
    Task<List<Unit>> Units(CancellationToken ct);
    Task<Unit?> Unit(Guid id, CancellationToken ct);
    Task<Topic?> Topic(Guid id, CancellationToken ct);
    Task<List<Student>> Students(CancellationToken ct);
    Task<Student?> Student(Guid id, CancellationToken ct);
    Task<List<TestSheet>> Tests(CancellationToken ct);
    Task<TestSheet?> Test(Guid id, CancellationToken ct);
    Task<Assignment?> Assignment(Guid id, CancellationToken ct);
    Task<MonthlyReport?> Report(Guid studentId, int year, int month, CancellationToken ct);
    void Add<T>(T entity) where T : class;
    void Remove<T>(T entity) where T : class;
    Task Save(CancellationToken ct);
}

public sealed class RuleException(string message) : Exception(message);

public record UnitInput(int Grade, string Name, int SortOrder);
public record TopicInput(string Name, int SortOrder);
public record StudentInput(string Name, int Grade);
public record QuestionInput(Guid TopicId, string CorrectAnswer);
public record TestInput(string Name, List<QuestionInput> Questions);
public record AssignInput(Guid StudentId, Guid TestId);
public record AnswersInput(List<string?> Answers);
public record ReportInput(string Evaluation, string Goals);

public record TopicView(Guid Id, string Name, int SortOrder, bool Archived);
public record UnitView(Guid Id, int Grade, string Name, int SortOrder, bool Archived, List<TopicView> Topics);
public record StudentView(Guid Id, string Name, int Grade, bool Archived);
public record QuestionView(Guid Id, int Position, Guid TopicId, string TopicName, int Grade, string UnitName, string CorrectAnswer);
public record TestView(Guid Id, string Name, List<QuestionView> Questions, int AssignmentCount);
public record AnswerView(Guid QuestionId, int Position, Guid TopicId, string? Choice, string CorrectAnswer, string Status, string TopicName, string UnitName, int Grade);
public record AssignmentView(Guid Id, Guid StudentId, Guid TestId, string TestName, DateTimeOffset AssignedAt,
    DateTimeOffset? CompletedAt, int StudentGrade, int Correct, int Wrong, int Blank, List<AnswerView> Answers);
public record TopicResult(string Topic, string Unit, int Grade, int Correct, int Wrong, int Blank)
{
    public int Total => Correct + Wrong + Blank;
}
public record ReportView(Guid StudentId, string StudentName, int Grade, int Year, int Month, string Evaluation,
    string Goals, int Correct, int Wrong, int Blank, List<AssignmentView> Assignments,
    List<TopicResult> Topics, string Summary, DateTimeOffset GeneratedAt);
