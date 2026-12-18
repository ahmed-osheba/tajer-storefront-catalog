using Tajer.Sample.Common;
using Tajer.Sample.Domain;

namespace Tajer.Sample.Features.Catalog;

public static class CatalogRules
{
    public const int DefaultPageSize = 12;
    public const int MaxPageSize = 48;
    public const int LowStockThreshold = 5;
    public static readonly TimeSpan NewFor = TimeSpan.FromDays(14);
}

public enum CatalogSort { Newest, PriceAsc, PriceDesc, BestSelling }

/// <summary>A validated, normalized catalog request: what the storefront asked for, ready to apply to any IQueryable.</summary>
public sealed record CatalogFilter(
    IReadOnlyList<string> Terms, Guid? CategoryId, decimal? MinPrice, decimal? MaxPrice, bool InStockOnly, CatalogSort Sort);

/// <summary>
/// Turns the query string into EF-translatable expressions. Pure: no database, no HTTP,
/// so the same code is unit-tested over a list and runs as SQL against SQL Server.
/// </summary>
public static class CatalogQueryBuilder
{
    private static readonly Dictionary<string, CatalogSort> Sorts = new(StringComparer.OrdinalIgnoreCase)
    {
        ["newest"] = CatalogSort.Newest,
        ["price_asc"] = CatalogSort.PriceAsc,
        ["price_desc"] = CatalogSort.PriceDesc,
        ["best_selling"] = CatalogSort.BestSelling,
    };

    public static string SortKey(CatalogSort s) => Sorts.First(kv => kv.Value == s).Key;

    public static CatalogSort ParseSort(string? value)
    {
        if (string.IsNullOrWhiteSpace(value)) return CatalogSort.Newest;
        return Sorts.TryGetValue(value.Trim(), out var s) ? s : throw new AppException("طريقة الترتيب غير معروفة", field: "sort");
    }

    /// <summary>Cross-field rules that DataAnnotations can't express; the category is resolved by the caller (it needs the store).</summary>
    public static CatalogFilter Build(CatalogQuery q, Guid? categoryId)
    {
        if (q.MinPrice is { } min && q.MaxPrice is { } max && min > max)
            throw new AppException("أقل سعر أكبر من أعلى سعر", field: "minPrice");
        return new CatalogFilter(ArabicText.Tokens(q.Search), categoryId, q.MinPrice, q.MaxPrice, q.InStock, ParseSort(q.Sort));
    }

    public static IQueryable<Product> ApplyFilters(this IQueryable<Product> source, CatalogFilter f)
    {
        var q = source;
        foreach (var term in f.Terms) q = q.Where(p => p.SearchText.Contains(term)); // every word must match
        if (f.CategoryId is { } cat) q = q.Where(p => p.CategoryId == cat);
        if (f.MinPrice is { } min) q = q.Where(p => p.Price >= min);
        if (f.MaxPrice is { } max) q = q.Where(p => p.Price <= max);
        if (f.InStockOnly) q = q.Where(p => p.Stock > 0);
        return q;
    }

    /// <summary>Every order ends with Id, so paging is stable when two products tie (same price, same sales).</summary>
    public static IOrderedQueryable<Product> ApplySort(this IQueryable<Product> source, CatalogSort sort) => sort switch
    {
        CatalogSort.PriceAsc => source.OrderBy(p => p.Price).ThenBy(p => p.Id),
        CatalogSort.PriceDesc => source.OrderByDescending(p => p.Price).ThenBy(p => p.Id),
        CatalogSort.BestSelling => source.OrderByDescending(p => p.SoldCount).ThenBy(p => p.Id),
        _ => source.OrderByDescending(p => p.CreatedAt).ThenBy(p => p.Id),
    };

    /// <summary>Whole-number discount for the badge; null when there is no real sale.</summary>
    public static int? DiscountPercent(decimal price, decimal? compareAt) =>
        compareAt is { } was && was > price && was > 0
            ? (int)Math.Round((1 - price / was) * 100, MidpointRounding.AwayFromZero)
            : null;
}
