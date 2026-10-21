namespace EyupFenist.Domain;

public sealed class Unit
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public int Grade { get; set; }
    public string Name { get; set; } = "";
    public int SortOrder { get; set; }
    public bool Archived { get; set; }
    public List<Topic> Topics { get; set; } = [];
}

public sealed class Topic
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid UnitId { get; set; }
    public Unit Unit { get; set; } = null!;
    public string Name { get; set; } = "";
    public int SortOrder { get; set; }
    public bool Archived { get; set; }
}

public sealed class Student
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = "";
    public int Grade { get; set; }
    public bool Archived { get; set; }
    public List<Assignment> Assignments { get; set; } = [];
    public List<MonthlyReport> Reports { get; set; } = [];
}

public sealed class TestSheet
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = "";
    public List<TestQuestion> Questions { get; set; } = [];
    public List<Assignment> Assignments { get; set; } = [];
}

public sealed class TestQuestion
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid TestSheetId { get; set; }
    public TestSheet TestSheet { get; set; } = null!;
    public int Position { get; set; }
    public Guid TopicId { get; set; }
    public Topic Topic { get; set; } = null!;
    public string CorrectAnswer { get; set; } = "A";
}

public sealed class Assignment
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid StudentId { get; set; }
    public Student Student { get; set; } = null!;
    public Guid TestSheetId { get; set; }
    public TestSheet TestSheet { get; set; } = null!;
    public DateTimeOffset AssignedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? CompletedAt { get; set; }
    public int StudentGrade { get; set; }
    public List<StudentAnswer> Answers { get; set; } = [];
}

public sealed class StudentAnswer
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid AssignmentId { get; set; }
    public Assignment Assignment { get; set; } = null!;
    public Guid TestQuestionId { get; set; }
    public TestQuestion TestQuestion { get; set; } = null!;
    public string? Choice { get; set; }
}

public sealed class MonthlyReport
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid StudentId { get; set; }
    public Student Student { get; set; } = null!;
    public int Year { get; set; }
    public int Month { get; set; }
    public string Evaluation { get; set; } = "";
    public string Goals { get; set; } = "";
}

public sealed class TeacherAccount
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Username { get; set; } = "";
    public string PasswordHash { get; set; } = "";
}
