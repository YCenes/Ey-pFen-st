using System.Security.Claims;
using System.Threading.RateLimiting;
using EyupFenist.Api;
using EyupFenist.Application;
using EyupFenist.Domain;
using EyupFenist.Infrastructure;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using QuestPDF.Infrastructure;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Logging.AddConsole();
var connection = builder.Configuration.GetConnectionString("Postgres")
    ?? throw new InvalidOperationException("ConnectionStrings:Postgres gerekli.");
builder.Services.AddDbContext<TeacherDbContext>(options => options.UseNpgsql(connection));
builder.Services.AddScoped<ITeacherStore, TeacherStore>();
builder.Services.AddScoped<TeacherService>();
builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddScoped<IPasswordHasher<TeacherAccount>, PasswordHasher<TeacherAccount>>();
builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme).AddCookie(options =>
{
    options.Cookie.Name = "eyupfenist.teacher";
    options.Cookie.HttpOnly = true;
    options.Cookie.SameSite = SameSiteMode.Strict;
    options.Cookie.SecurePolicy = builder.Configuration.GetValue<bool>("Teacher:SecureCookies")
        ? CookieSecurePolicy.Always : CookieSecurePolicy.SameAsRequest;
    options.ExpireTimeSpan = TimeSpan.FromHours(8);
    options.SlidingExpiration = true;
    options.Events.OnRedirectToLogin = context => { context.Response.StatusCode = 401; return Task.CompletedTask; };
    options.Events.OnRedirectToAccessDenied = context => { context.Response.StatusCode = 403; return Task.CompletedTask; };
});
builder.Services.AddAuthorization();
builder.Services.AddRateLimiter(options =>
{
    options.AddPolicy("login", context => RateLimitPartition.GetFixedWindowLimiter(
        context.Connection.RemoteIpAddress?.ToString() ?? "unknown", _ => new FixedWindowRateLimiterOptions
        { PermitLimit = 5, Window = TimeSpan.FromMinutes(5), QueueLimit = 0 }));
    options.RejectionStatusCode = 429;
});
builder.Services.AddDataProtection().PersistKeysToFileSystem(new DirectoryInfo(
    builder.Configuration["DataProtection:KeyPath"] ?? Path.Combine(builder.Environment.ContentRootPath, "keys")));
QuestPDF.Settings.License = LicenseType.Community;

var app = builder.Build();
app.UseDefaultFiles();
app.UseStaticFiles();
app.Use(async (context, next) =>
{
    if (context.Request.Path.StartsWithSegments("/api") &&
        context.Request.Method is not ("GET" or "HEAD" or "OPTIONS") &&
        context.Request.Headers["X-Requested-With"] != "XMLHttpRequest")
    {
        context.Response.StatusCode = 400;
        await context.Response.WriteAsJsonAsync(new { error = "Geçersiz istek." });
        return;
    }
    await next();
});
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();
app.Use(async (context, next) =>
{
    try { await next(); }
    catch (RuleException e)
    {
        context.Response.StatusCode = 400;
        await context.Response.WriteAsJsonAsync(new { error = e.Message });
    }
});

app.MapGet("/healthz", () => Results.Ok(new { status = "ok" }));
app.MapGet("/api/auth/session", (ClaimsPrincipal user) => Results.Ok(new { authenticated = user.Identity?.IsAuthenticated == true }));
app.MapPost("/api/auth/login", async (LoginInput input, TeacherDbContext db, IPasswordHasher<TeacherAccount> hasher,
    HttpContext context, CancellationToken ct) =>
{
    var account = await db.Accounts.SingleOrDefaultAsync(ct);
    if (account is null || string.IsNullOrEmpty(input.Password) || !string.Equals(account.Username, input.Username, StringComparison.Ordinal) ||
        hasher.VerifyHashedPassword(account, account.PasswordHash, input.Password) == PasswordVerificationResult.Failed)
        return Results.Unauthorized();
    var identity = new ClaimsIdentity([new Claim(ClaimTypes.NameIdentifier, account.Id.ToString()),
        new Claim(ClaimTypes.Name, account.Username)], CookieAuthenticationDefaults.AuthenticationScheme);
    await context.SignInAsync(CookieAuthenticationDefaults.AuthenticationScheme, new ClaimsPrincipal(identity));
    return Results.Ok(new { authenticated = true });
}).RequireRateLimiting("login");
app.MapPost("/api/auth/logout", async (HttpContext context) =>
{
    await context.SignOutAsync(); return Results.NoContent();
}).RequireAuthorization();

app.MapTeacherEndpoints();
app.MapFallback("/api/{**path}", context =>
{
    context.Response.StatusCode = StatusCodes.Status404NotFound;
    return Task.CompletedTask;
});
app.MapFallbackToFile("index.html");

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<TeacherDbContext>();
    await db.Database.MigrateAsync();
    if (!await db.Accounts.AnyAsync())
    {
        var username = app.Configuration["Teacher:Username"];
        var password = app.Configuration["Teacher:Password"];
        if (string.IsNullOrWhiteSpace(username) || string.IsNullOrWhiteSpace(password) || password.Length < 12)
            throw new InvalidOperationException("İlk kurulumda Teacher:Username ve en az 12 karakterlik Teacher:Password gerekli.");
        var account = new TeacherAccount { Username = username.Trim() };
        account.PasswordHash = scope.ServiceProvider.GetRequiredService<IPasswordHasher<TeacherAccount>>()
            .HashPassword(account, password);
        db.Accounts.Add(account);
        await db.SaveChangesAsync();
    }
}

app.Run();

public record LoginInput(string Username, string Password);
public partial class Program;
