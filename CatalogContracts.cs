using System.ComponentModel.DataAnnotations;

namespace Tajer.Sample.Features.Catalog;

/// <summary>Query string of <c>GET /api/store/{storeSlug}/products</c>. Every field is optional.</summary>
public sealed record CatalogQuery(
    [MaxLength(100, ErrorMessage = "نص البحث أطول من 100 حرف")] string? Search = null,
    [MaxLength(60, ErrorMessage = "اسم القسم غير صحيح")] string? Category = null,
    [Range(0, 1_000_000, ErrorMessage = "أقل سعر لازم يكون صفر أو أكثر")] decimal? MinPrice = null,
    [Range(0, 1_000_000, ErrorMessage = "أعلى سعر لازم يكون صفر أو أكثر")] decimal? MaxPrice = null,
    bool InStock = false,
    [MaxLength(20, ErrorMessage = "طريقة الترتيب غير معروفة")] string? Sort = null,
    [Range(1, 10_000, ErrorMessage = "رقم الصفحة يبدأ من 1")] int Page = 1,
    [Range(1, CatalogRules.MaxPageSize, ErrorMessage = "عدد المنتجات في الصفحة من 1 إلى 48")] int PageSize = CatalogRules.DefaultPageSize);

public sealed record ProductCardDto(
    Guid Id, string Slug, string Name, string CategorySlug, string CategoryName, string ImageUrl,
    decimal Price, decimal? CompareAtPrice, int? DiscountPercent,
    bool InStock, int? OnlyLeft, decimal RatingAverage, int RatingCount, bool IsNew);

public sealed record CatalogPage(IReadOnlyList<ProductCardDto> Items, int Page, int PageSize, int Total, int TotalPages, string Sort);

public sealed record CategoryDto(Guid Id, string Slug, string Name, int ProductCount);

public sealed record StoreDto(string Slug, string Name, string Tagline, string Currency, int ProductCount, decimal PriceMin, decimal PriceMax);
