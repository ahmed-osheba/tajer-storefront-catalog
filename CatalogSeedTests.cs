using Tajer.Sample.Data;

namespace Tajer.Sample.Tests;

public class CatalogSeedTests
{
    private static readonly DateTimeOffset Anchor = new(2026, 12, 1, 9, 0, 0, TimeSpan.Zero);

    [Fact]
    public void Same_anchor_gives_the_same_catalog()
    {
        var a = CatalogSeed.Generate(Anchor).Products;
        var b = CatalogSeed.Generate(Anchor).Products;
        Assert.Equal(
            a.Select(p => (p.Id, p.Price, p.CompareAtPrice, p.Stock, p.SoldCount, p.RatingAverage, p.CreatedAt)),
            b.Select(p => (p.Id, p.Price, p.CompareAtPrice, p.Stock, p.SoldCount, p.RatingAverage, p.CreatedAt)));
    }

    [Fact]
    public void Main_store_has_forty_published_products_in_five_categories()
    {
        var data = CatalogSeed.Generate(Anchor);
        var store = data.Stores.Single(s => s.Slug == CatalogSeed.MainStore);
        var published = data.Products.Where(p => p.StoreId == store.Id && p.IsPublished).ToList();
        Assert.Equal(40, published.Count);
        Assert.All(published.GroupBy(p => p.CategoryId), g => Assert.Equal(8, g.Count()));
        Assert.Equal(5, data.Categories.Count(c => c.StoreId == store.Id));
    }

    [Fact]
    public void Ids_slugs_and_images_are_well_formed()
    {
        var products = CatalogSeed.Generate(Anchor).Products;
        Assert.Equal(products.Count, products.Select(p => p.Id).Distinct().Count());
        Assert.All(products, p => Assert.Matches(@"^/products/[a-z-]+-[1-3]\.svg$", p.ImageUrl));
        Assert.All(products.Where(p => p.CompareAtPrice is not null), p => Assert.True(p.CompareAtPrice > p.Price));
    }
}
