// Mirrors the API contracts in backend/Tajer.Sample.Api/Features/Catalog/CatalogContracts.cs

export type SortKey = 'newest' | 'price_asc' | 'price_desc' | 'best_selling';

export interface StoreInfo {
  slug: string;
  name: string;
  tagline: string;
  currency: string;
  productCount: number;
  priceMin: number;
  priceMax: number;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  productCount: number;
}

export interface ProductCard {
  id: string;
  slug: string;
  name: string;
  categorySlug: string;
  categoryName: string;
  imageUrl: string;
  price: number;
  compareAtPrice: number | null;
  discountPercent: number | null;
  inStock: boolean;
  onlyLeft: number | null;
  ratingAverage: number;
  ratingCount: number;
  isNew: boolean;
}

export interface CatalogPage {
  items: ProductCard[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  sort: SortKey;
}
