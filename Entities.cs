namespace Tajer.Sample.Domain;

/// <summary>A merchant's store (the tenant). Every category and product belongs to exactly one store.</summary>
public sealed class Store
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Slug { get; set; } = "";
    public string Name { get; set; } = "";
    public string Tagline { get; set; } = "";
    public string Currency { get; set; } = "SAR";
}

public sealed class Category
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid StoreId { get; set; }
    public string Slug { get; set; } = "";
    public string Name { get; set; } = "";
    public int SortOrder { get; set; }
}

public sealed class Product
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid StoreId { get; set; }
    public Guid CategoryId { get; set; }
    public Category? Category { get; set; }
    public string Slug { get; set; } = "";
    public string Name { get; set; } = "";
    public string ShortDescription { get; set; } = "";
    public string ImageUrl { get; set; } = "";

    /// <summary>The price the shopper pays now.</summary>
    public decimal Price { get; set; }

    /// <summary>The old price shown struck through when the product is on sale (null = no sale).</summary>
    public decimal? CompareAtPrice { get; set; }

    public int Stock { get; set; }
    public int SoldCount { get; set; }
    public decimal RatingAverage { get; set; }
    public int RatingCount { get; set; }
    public bool IsPublished { get; set; } = true;
    public DateTimeOffset CreatedAt { get; set; }

    /// <summary>Name + description, Arabic-normalized. Kept in sync by <c>AppDbContext</c> on every save, so search is a plain LIKE.</summary>
    public string SearchText { get; set; } = "";
}
