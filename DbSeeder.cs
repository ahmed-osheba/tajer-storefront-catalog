using Microsoft.EntityFrameworkCore;

namespace Tajer.Sample.Data;

public static class DbSeeder
{
    /// <summary>Loads the fictional demo stores once (a database that already has stores is left as it is).</summary>
    public static async Task SeedAsync(AppDbContext db, TimeProvider clock, CancellationToken ct = default)
    {
        if (await db.Stores.AnyAsync(ct)) return;
        var data = CatalogSeed.Generate(clock.GetUtcNow());
        db.Stores.AddRange(data.Stores);
        db.Categories.AddRange(data.Categories);
        db.Products.AddRange(data.Products);
        await db.SaveChangesAsync(ct);
    }
}
