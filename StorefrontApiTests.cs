using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Tajer.Sample.Data;
using Tajer.Sample.Features.Catalog;

namespace Tajer.Sample.Tests;

public class StorefrontApiTests(TestApp app) : IClassFixture<TestApp>
{
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);
    private readonly HttpClient _http = app.CreateClient();
    private const string A = "/api/store/" + CatalogSeed.MainStore;
    private const string B = "/api/store/" + CatalogSeed.OtherStore;

    /// <summary>The seed's relative order (sales, dates, stock) doesn't depend on the anchor date.</summary>
    private static readonly CatalogSeed.SeedData Seed = CatalogSeed.Generate(DateTimeOffset.UnixEpoch);
    private static IEnumerable<Domain.Product> SeedA => Seed.Products.Where(p => p.StoreId == Seed.Stores[0].Id && p.IsPublished);

    private async Task<CatalogPage> Page(string query, string store = A) =>
        (await _http.GetFromJsonAsync<CatalogPage>($"{store}/products{query}", Json))!;

    private async Task<string> ExpectBadRequest(string url)
    {
        var res = await _http.GetAsync(url);
        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
        Assert.Equal("application/problem+json", res.Content.Headers.ContentType?.MediaType);
        return await res.Content.ReadAsStringAsync();
    }

    // ---- paging -------------------------------------------------------------------------------------------

    [Fact]
    public async Task First_page_uses_the_default_size_and_reports_totals()
    {
        var page = await Page("");
        Assert.Equal(12, page.Items.Count);
        Assert.Equal((1, 12, 40, 4, "newest"), (page.Page, page.PageSize, page.Total, page.TotalPages, page.Sort));
    }

    [Fact]
    public async Task Walking_every_page_returns_each_product_exactly_once()
    {
        var ids = new List<Guid>();
        for (var p = 1; p <= 5; p++) ids.AddRange((await Page($"?pageSize=9&page={p}&sort=price_asc")).Items.Select(i => i.Id));
        Assert.Equal(40, ids.Count);
        Assert.Equal(40, ids.Distinct().Count());
        Assert.Empty((await Page("?pageSize=9&page=6")).Items);
    }

    [Theory]
    [InlineData("?pageSize=49")]
    [InlineData("?pageSize=0")]
    [InlineData("?page=0")]
    public async Task Out_of_range_paging_is_400_in_arabic(string query)
    {
        var body = await ExpectBadRequest($"{A}/products{query}");
        Assert.Contains("راجع قيم البحث والتصفية", body);
        Assert.Matches("\"(page|pageSize)\":", body); // field keys use the query-string names
    }

    [Fact]
    public async Task Page_size_48_is_the_largest_allowed() =>
        Assert.Equal(40, (await Page("?pageSize=48")).Items.Count);

    // ---- sorting ------------------------------------------------------------------------------------------

    [Fact]
    public async Task Price_sorts_are_monotonic()
    {
        var up = (await Page("?pageSize=48&sort=price_asc")).Items.Select(i => i.Price).ToList();
        var down = (await Page("?pageSize=48&sort=price_desc")).Items.Select(i => i.Price).ToList();
        Assert.Equal(up.Order(), up);
        Assert.Equal(up.OrderDescending(), down);
    }

    [Fact]
    public async Task Best_selling_and_newest_follow_the_seed()
    {
        var best = (await Page("?pageSize=5&sort=best_selling")).Items.Select(i => i.Id);
        Assert.Equal(SeedA.OrderByDescending(p => p.SoldCount).ThenBy(p => p.Id).Take(5).Select(p => p.Id), best);

        var newest = (await Page("?pageSize=5")).Items.Select(i => i.Id);
        Assert.Equal(SeedA.OrderByDescending(p => p.CreatedAt).ThenBy(p => p.Id).Take(5).Select(p => p.Id), newest);
    }

    [Fact]
    public async Task Unknown_sort_is_400() =>
        Assert.Contains("طريقة الترتيب غير معروفة", await ExpectBadRequest($"{A}/products?sort=cheapest"));

    // ---- filters ------------------------------------------------------------------------------------------

    [Fact]
    public async Task Category_filter_matches_the_category_count()
    {
        var page = await Page("?category=coffee&pageSize=48");
        Assert.Equal(8, page.Total);
        Assert.All(page.Items, i => Assert.Equal("coffee", i.CategorySlug));
    }

    [Fact]
    public async Task Price_range_is_inclusive()
    {
        var page = await Page("?minPrice=45&maxPrice=65&pageSize=48");
        Assert.Equal(SeedA.Count(p => p.Price is >= 45 and <= 65), page.Total);
        Assert.Contains(page.Items, i => i.Price == 45);
        Assert.Contains(page.Items, i => i.Price == 65);
    }

    [Fact]
    public async Task In_stock_only_hides_sold_out_products()
    {
        var page = await Page("?inStock=true&pageSize=48");
        Assert.Equal(SeedA.Count(p => p.Stock > 0), page.Total);
        Assert.All(page.Items, i => Assert.True(i.InStock));
        Assert.Contains((await Page("?pageSize=48")).Items, i => !i.InStock); // sold-out items are listed otherwise
    }

    [Fact]
    public async Task Search_is_spelling_tolerant_and_combines_with_filters()
    {
        Assert.Equal(SeedA.Count(p => $"{p.Name} {p.ShortDescription}".Contains("قهوة")), (await Page("?search=قهوه")).Total);
        Assert.Equal("yirgacheffe", (await Page("?search=اثيوبيه")).Items.Single().Slug);
        Assert.Equal("ajwa-madinah", (await Page("?search=عجوه المدينه")).Items.Single().Slug);
        Assert.Equal(3, (await Page("?search=لوز&category=nuts-sweets")).Total); // in names and descriptions
    }

    [Fact]
    public async Task Sale_items_carry_old_price_and_discount()
    {
        var sale = (await Page("?pageSize=48")).Items.Where(i => i.CompareAtPrice is not null).ToList();
        Assert.NotEmpty(sale);
        Assert.All(sale, i => Assert.Equal(CatalogQueryBuilder.DiscountPercent(i.Price, i.CompareAtPrice), i.DiscountPercent));
    }

    [Fact]
    public async Task Drafts_are_never_listed() =>
        Assert.Equal(0, (await Page("?search=مسودة")).Total);

    [Theory]
    [InlineData("?minPrice=100&maxPrice=50", "أقل سعر أكبر من أعلى سعر")]
    [InlineData("?minPrice=-1", "أقل سعر لازم يكون صفر أو أكثر")]
    [InlineData("?minPrice=abc", "غير صحيحة")]
    [InlineData("?inStock=maybe", "غير صحيحة")]
    [InlineData("?category=perfumes-x", "القسم غير موجود في هذا المتجر")]
    public async Task Invalid_filters_are_400_with_an_arabic_message(string query, string message) =>
        Assert.Contains(message, await ExpectBadRequest($"{A}/products{query}"));

    // ---- tenancy ------------------------------------------------------------------------------------------

    [Fact]
    public async Task Store_A_never_returns_store_B_products()
    {
        var a = (await Page("?pageSize=48")).Items.Select(i => i.Id).ToHashSet();
        var b = (await Page("?pageSize=48", B)).Items.Select(i => i.Id).ToList();
        Assert.Equal(6, b.Count);
        Assert.DoesNotContain(b, a.Contains);

        Assert.True((await Page("?search=بخور", B)).Total > 0);
        Assert.Equal(0, (await Page("?search=بخور")).Total);
    }

    [Fact]
    public async Task A_category_of_store_B_is_unknown_in_store_A() =>
        Assert.Contains("القسم غير موجود في هذا المتجر", await ExpectBadRequest($"{A}/products?category=oud"));

    [Theory]
    [InlineData("/api/store/no-such-store/products")]
    [InlineData("/api/store/Bad_Slug!/categories")]
    public async Task Unknown_store_is_404(string url)
    {
        var res = await _http.GetAsync(url);
        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
        Assert.Contains("المتجر غير موجود", await res.Content.ReadAsStringAsync());
    }

    // ---- categories and store header ----------------------------------------------------------------------

    [Fact]
    public async Task Categories_come_with_counts_per_store()
    {
        var a = (await _http.GetFromJsonAsync<List<CategoryDto>>($"{A}/categories", Json))!;
        Assert.Equal(["dates", "coffee", "nuts-sweets", "spices", "tools"], a.Select(c => c.Slug));
        Assert.All(a, c => Assert.Equal(8, c.ProductCount)); // the draft is not counted

        var b = (await _http.GetFromJsonAsync<List<CategoryDto>>($"{B}/categories", Json))!;
        Assert.Equal(["oud", "perfumes"], b.Select(c => c.Slug));
    }

    [Fact]
    public async Task Store_header_reports_count_and_price_bounds()
    {
        var s = (await _http.GetFromJsonAsync<StoreDto>(A, Json))!;
        Assert.Equal(("متجر نخلة للتمور والقهوة", 40, 15m, 189m), (s.Name, s.ProductCount, s.PriceMin, s.PriceMax));
    }
}
