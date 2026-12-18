using Microsoft.AspNetCore.Mvc;

namespace Tajer.Sample.Features.Catalog;

/// <summary>Public, anonymous storefront endpoints. The store comes from the URL; nothing here reads another store.</summary>
[ApiController, Route("api/store/{storeSlug}")]
public sealed class StorefrontController(CatalogService catalog) : ControllerBase
{
    [HttpGet]
    public Task<StoreDto> Store(string storeSlug, CancellationToken ct) => catalog.GetStoreAsync(storeSlug, ct);

    [HttpGet("categories")]
    public Task<IReadOnlyList<CategoryDto>> Categories(string storeSlug, CancellationToken ct) => catalog.GetCategoriesAsync(storeSlug, ct);

    [HttpGet("products")]
    public Task<CatalogPage> Products(string storeSlug, [FromQuery] CatalogQuery query, CancellationToken ct) => catalog.SearchAsync(storeSlug, query, ct);
}
