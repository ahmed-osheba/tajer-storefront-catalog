using System.Text.Json;
using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Tajer.Sample.Common;
using Tajer.Sample.Data;
using Tajer.Sample.Features.Catalog;

var builder = WebApplication.CreateBuilder(args);

// SQL Server when a connection string is set, otherwise an in-memory store so the sample runs with zero setup.
var cs = builder.Configuration.GetConnectionString("Default");
builder.Services.AddDbContext<AppDbContext>(o =>
{
    if (string.IsNullOrWhiteSpace(cs)) o.UseInMemoryDatabase("tajer-sample");
    else o.UseSqlServer(cs);
});

builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddScoped<CatalogService>();
builder.Services.AddProblemDetails();
builder.Services
    .AddControllers(o =>
    {
        // Query-string values that can't be read (e.g. minPrice=abc) get an Arabic message too.
        var m = o.ModelBindingMessageProvider;
        m.SetAttemptedValueIsInvalidAccessor((value, _) => $"القيمة «{value}» غير صحيحة");
        m.SetValueIsInvalidAccessor(value => $"القيمة «{value}» غير صحيحة");
        m.SetValueMustBeANumberAccessor(_ => "القيمة لازم تكون رقمًا");
        m.SetNonPropertyAttemptedValueIsInvalidAccessor(value => $"القيمة «{value}» غير صحيحة");
    })
    .ConfigureApiBehaviorOptions(o => o.InvalidModelStateResponseFactory = ctx =>
    {
        // Same camelCase keys as the query string (and as AppException's field names).
        var errors = ctx.ModelState
            .Where(e => e.Value is { Errors.Count: > 0 })
            .ToDictionary(e => JsonNamingPolicy.CamelCase.ConvertName(e.Key), e => e.Value!.Errors.Select(x => x.ErrorMessage).ToArray());
        var problem = new ValidationProblemDetails(errors) { Title = "راجع قيم البحث والتصفية", Status = StatusCodes.Status400BadRequest };
        return new BadRequestObjectResult(problem) { ContentTypes = { "application/problem+json" } };
    })
    .AddJsonOptions(o => o.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter()));
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p
    .WithOrigins(builder.Configuration.GetSection("Cors:Origins").Get<string[]>() ?? ["http://localhost:5173"])
    .AllowAnyHeader().AllowAnyMethod()));

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    await db.Database.EnsureCreatedAsync();
    await DbSeeder.SeedAsync(db, scope.ServiceProvider.GetRequiredService<TimeProvider>());
}

app.UseExceptionHandler();
app.UseAppErrors();
app.UseCors();
app.MapControllers();
app.MapGet("/api/health", () => Results.Ok(new { status = "ok" }));

app.Run();

/// <summary>Exposed for the integration tests (WebApplicationFactory).</summary>
public partial class Program;
