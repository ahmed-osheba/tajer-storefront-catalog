using Tajer.Sample.Common;
using Tajer.Sample.Domain;
using Tajer.Sample.Features.Catalog;

namespace Tajer.Sample.Tests;

/// <summary>The filter/sort builder runs over a plain list here; in the API the same expressions become SQL.</summary>
public class CatalogQueryBuilderTests
{
    private static readonly Guid Dates = Guid.NewGuid(), Coffee = Guid.NewGuid();
    private static readonly DateTimeOffset T0 = new(2026, 12, 1, 0, 0, 0, TimeSpan.Zero);

    private static Product P(string name, decimal price, Guid cat, int stock = 10, int sold = 0, int ageDays = 0) => new()
    {
        Id = Guid.NewGuid(), Name = name, Price = price, CategoryId = cat, Stock = stock, SoldCount = sold,
        CreatedAt = T0.AddDays(-ageDays), SearchText = ArabicText.Normalize(name),
    };

    private static readonly Product[] Items =
    [
        P("تمر سكري مفتّل", 65, Dates, sold: 300, ageDays: 3),
        P("تمر عجوة المدينة", 95, Dates, stock: 0, sold: 120, ageDays: 10),
        P("قهوة إثيوبية يرغاتشيفي", 72, Coffee, sold: 800, ageDays: 1),
        P("قهوة سعودية شقراء", 45, Coffee, stock: 2, sold: 50, ageDays: 30),
    ];

    private static List<Product> Run(CatalogQuery q, Guid? cat = null)
    {
        var f = CatalogQueryBuilder.Build(q, cat);
        return Items.AsQueryable().ApplyFilters(f).ApplySort(f.Sort).ToList();
    }

    [Fact]
    public void Search_ignores_hamza_and_ta_marbuta_spelling()
    {
        Assert.Equal(2, Run(new CatalogQuery(Search: "قهوه")).Count);
        Assert.Single(Run(new CatalogQuery(Search: "اثيوبيه")));
        Assert.Single(Run(new CatalogQuery(Search: "عجوه المدينه")));
    }

    [Fact]
    public void Every_search_word_must_match() =>
        Assert.Empty(Run(new CatalogQuery(Search: "تمر قهوة")));

    [Fact]
    public void Category_price_range_and_stock_combine()
    {
        Assert.Equal(2, Run(new CatalogQuery(), Dates).Count);
        Assert.Equal([65m, 72m], Run(new CatalogQuery(MinPrice: 65, MaxPrice: 72, Sort: "price_asc")).Select(p => p.Price));
        Assert.DoesNotContain(Run(new CatalogQuery(InStock: true)), p => p.Stock == 0);
        Assert.Single(Run(new CatalogQuery(InStock: true), Dates));
    }

    [Theory]
    [InlineData("price_asc", new[] { 45, 65, 72, 95 })]
    [InlineData("price_desc", new[] { 95, 72, 65, 45 })]
    [InlineData("best_selling", new[] { 72, 65, 95, 45 })]
    [InlineData("newest", new[] { 72, 65, 95, 45 })]
    [InlineData(null, new[] { 72, 65, 95, 45 })]
    public void Sorts(string? sort, int[] expectedPrices) =>
        Assert.Equal(expectedPrices.Select(x => (decimal)x), Run(new CatalogQuery(Sort: sort)).Select(p => p.Price));

    [Fact]
    public void Ties_are_broken_by_id_so_pages_never_overlap()
    {
        var twins = Enumerable.Range(0, 6).Select(_ => P("تمر", 10, Dates)).ToArray();
        var sorted = twins.AsQueryable().ApplySort(CatalogSort.PriceAsc).Select(p => p.Id).ToList();
        Assert.Equal(twins.Select(p => p.Id).OrderBy(id => id), sorted);
    }

    [Fact]
    public void Unknown_sort_is_rejected_in_arabic()
    {
        var ex = Assert.Throws<AppException>(() => CatalogQueryBuilder.ParseSort("cheapest"));
        Assert.Equal("sort", ex.Field);
        Assert.Contains("الترتيب", ex.Message);
    }

    [Fact]
    public void Min_price_above_max_price_is_rejected()
    {
        var ex = Assert.Throws<AppException>(() => CatalogQueryBuilder.Build(new CatalogQuery(MinPrice: 100, MaxPrice: 50), null));
        Assert.Equal("minPrice", ex.Field);
    }

    [Theory]
    [InlineData(80.0, 100.0, 20)]
    [InlineData(65.0, 75.0, 13)]
    [InlineData(100.0, 100.0, null)]
    [InlineData(100.0, 90.0, null)]
    [InlineData(50.0, null, null)]
    public void Discount_badge(double price, double? compareAt, int? expected) =>
        Assert.Equal(expected, CatalogQueryBuilder.DiscountPercent((decimal)price, (decimal?)compareAt));
}
