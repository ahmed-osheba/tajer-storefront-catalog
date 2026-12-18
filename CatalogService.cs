using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;
using Tajer.Sample.Common;
using Tajer.Sample.Data;
using Tajer.Sample.Domain;

namespace Tajer.Sample.Features.Catalog;

/// <summary>
/// Read side of one store's catalog. Tenant isolation lives in one place: every query starts from
/// <see cref="StoreProducts"/>, which is already scoped to the store resolved from the URL.
/// </summary>
public sealed partial class CatalogService(AppDbContext db, TimeProvider clock)
{
    public async Task<StoreDto> GetStoreAsync(string storeSlug, CancellationToken ct)
    {
        var store = await FindStoreAsync(storeSlug, ct);
        var prices = await StoreProducts(store.Id)
            .GroupBy(_ => 1)
            .Select(g => new { Count = g.Count(), Min = g.Min(p => p.Price), Max = g.Max(p => p.Price) })
            .FirstOrDefaultAsync(ct);
        return new StoreDto(store.Slug, store.Name, store.Tagline, store.Currency, prices?.Count ?? 0, prices?.Min ?? 0, prices?.Max ?? 0);
    }

    public async Task<IReadOnlyList<CategoryDto>> GetCategoriesAsync(string storeSlug, CancellationToken ct)
    {
        var store = await FindStoreAsync(storeSlug, ct);
        var counts = await StoreProducts(store.Id)
            .GroupBy(p => p.CategoryId)
            .Select(g => new { g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.Key, x => x.Count, ct);
        var cats = await db.Categories.AsNoTracking()
            .Where(c => c.StoreId == store.Id)
            .OrderBy(c => c.SortOrder).ThenBy(c => c.Name)
            .ToListAsync(ct);
        return cats.Select(c => new CategoryDto(c.Id, c.Slug, c.Name, counts.GetValueOrDefault(c.Id))).ToList();
    }

    public async Task<CatalogPage> SearchAsync(string storeSlug, CatalogQuery q, CancellationToken ct)
    {
        var store = await FindStoreAsync(storeSlug, ct);

        Guid? categoryId = null;
        if (!string.IsNullOrWhiteSpace(q.Category))
        {
            var slug = q.Category.Trim().ToLowerInvariant();
            categoryId = await db.Categories.Where(c => c.StoreId == store.Id && c.Slug == slug).Select(c => (Guid?)c.Id).FirstOrDefaultAsync(ct)
                ?? throw new AppException("القسم غير موجود في هذا المتجر", field: "category");
        }

        var filter = CatalogQueryBuilder.Build(q, categoryId);
        var matches = StoreProducts(store.Id).ApplyFilters(filter);

        var total = await matches.CountAsync(ct);
        var rows = await matches
            .ApplySort(filter.Sort)
            .Skip((q.Page - 1) * q.PageSize)
            .Take(q.PageSize)
            .Select(p => new
            {
                p.Id, p.Slug, p.Name, CategorySlug = p.Category!.Slug, CategoryName = p.Category.Name, p.ImageUrl,
                p.Price, p.CompareAtPrice, p.Stock, p.RatingAverage, p.RatingCount, p.CreatedAt,
            })
            .ToListAsync(ct);

        var newSince = clock.GetUtcNow() - CatalogRules.NewFor;
        var items = rows.Select(p => new ProductCardDto(
            p.Id, p.Slug, p.Name, p.CategorySlug, p.CategoryName, p.ImageUrl,
            p.Price, p.CompareAtPrice, CatalogQueryBuilder.DiscountPercent(p.Price, p.CompareAtPrice),
            InStock: p.Stock > 0,
            OnlyLeft: p.Stock is > 0 and <= CatalogRules.LowStockThreshold ? p.Stock : null,
            p.RatingAverage, p.RatingCount, IsNew: p.CreatedAt >= newSince)).ToList();

        var pages = (int)Math.Ceiling(total / (double)q.PageSize);
        return new CatalogPage(items, q.Page, q.PageSize, total, pages, CatalogQueryBuilder.SortKey(filter.Sort));
    }

    /// <summary>The only entry point to products: this store's published products, nothing else.</summary>
    private IQueryable<Product> StoreProducts(Guid storeId) =>
        db.Products.AsNoTracking().Where(p => p.StoreId == storeId && p.IsPublished);

    private async Task<Store> FindStoreAsync(string storeSlug, CancellationToken ct)
    {
        var slug = storeSlug.Trim().ToLowerInvariant();
        if (!SlugPattern().IsMatch(slug)) throw new AppException("المتجر غير موجود", StatusCodes.Status404NotFound);
        return await db.Stores.AsNoTracking().FirstOrDefaultAsync(s => s.Slug == slug, ct)
            ?? throw new AppException("المتجر غير موجود", StatusCodes.Status404NotFound);
    }

    [GeneratedRegex("^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$")]
    private static partial Regex SlugPattern();
}
