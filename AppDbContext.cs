using Microsoft.EntityFrameworkCore;
using Tajer.Sample.Common;
using Tajer.Sample.Domain;

namespace Tajer.Sample.Data;

public sealed class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Store> Stores => Set<Store>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Product> Products => Set<Product>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<Store>(e =>
        {
            e.Property(x => x.Slug).HasMaxLength(40);
            e.HasIndex(x => x.Slug).IsUnique();
            e.Property(x => x.Name).HasMaxLength(120);
            e.Property(x => x.Tagline).HasMaxLength(200);
            e.Property(x => x.Currency).HasMaxLength(3);
        });
        b.Entity<Category>(e =>
        {
            e.Property(x => x.Slug).HasMaxLength(60);
            e.Property(x => x.Name).HasMaxLength(120);
            e.HasIndex(x => new { x.StoreId, x.Slug }).IsUnique(); // slugs are unique per store, not globally
            e.HasOne<Store>().WithMany().HasForeignKey(x => x.StoreId).OnDelete(DeleteBehavior.Cascade);
        });
        b.Entity<Product>(e =>
        {
            e.Property(x => x.Slug).HasMaxLength(80);
            e.Property(x => x.Name).HasMaxLength(200);
            e.Property(x => x.ShortDescription).HasMaxLength(500);
            e.Property(x => x.ImageUrl).HasMaxLength(300);
            e.Property(x => x.SearchText).HasMaxLength(800);
            e.Property(x => x.Price).HasPrecision(18, 2);
            e.Property(x => x.CompareAtPrice).HasPrecision(18, 2);
            e.Property(x => x.RatingAverage).HasPrecision(3, 2);
            e.HasIndex(x => new { x.StoreId, x.Slug }).IsUnique();
            // Every catalog query starts with the store and the published flag, then filters/sorts within it.
            e.HasIndex(x => new { x.StoreId, x.IsPublished, x.CategoryId, x.Price });
            e.HasOne<Store>().WithMany().HasForeignKey(x => x.StoreId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.Category).WithMany().HasForeignKey(x => x.CategoryId).OnDelete(DeleteBehavior.NoAction);
        });
    }

    public override Task<int> SaveChangesAsync(CancellationToken ct = default)
    {
        foreach (var entry in ChangeTracker.Entries<Product>())
            if (entry.State is EntityState.Added or EntityState.Modified)
                entry.Entity.SearchText = ArabicText.Normalize($"{entry.Entity.Name} {entry.Entity.ShortDescription}");
        return base.SaveChangesAsync(ct);
    }
}
