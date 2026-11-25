/**
 * Katalog API klienti.
 *
 * lib/api.ts dan ATAYLAB alohida: u Firebase'ni import qiladi va faqat
 * brauzerda ishlaydi. Katalog endpointlari ommaviy (token kerak emas),
 * shuning uchun bu fayl server komponentlarida ham ishlaydi.
 */

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export type CatalogVariant = {
  id: string;
  color: string;
  colorHex: string;
  size: string;
  stock: number;
};

export type CatalogProduct = {
  id: string;
  name: string;
  category: string;
  categoryName: string;
  categoryGroup: string;
  isNew: boolean;
  price: number;
  rating: number;
  reviews: number;
  images: string[];
  alt: string;
  badge: string | null;
  description: string;
  details: string;
  consideredTogether: string[];
  variants: CatalogVariant[];
  /** Serverda hisoblanadi — brauzerda o'zgartirib bo'lmaydi */
  totalStock: number;
  stockStatus: "In stock" | "Low stock";
  inStock: boolean;
};

export type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
};

export type CategoryInfo = {
  name: string;
  group: string;
  count: number;
  cover: string;
};

export type FilterOptions = {
  sizes: string[];
  colors: { name: string; hex: string }[];
  price: { min: number; max: number };
};

export class CatalogError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "CatalogError";
  }
}

async function get<T>(path: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      // Zaxira (stock) va narx o'zgaruvchan — keshlanmasligi kerak.
      // Next 16'da `cache` berilmasa, so'rov `next build` paytida bir marta
      // bajarilib qotib qolishi mumkin (Request-time API'lardan oldin bo'lsa).
      cache: "no-store",
    });
  } catch {
    throw new CatalogError(0, "Backend javob bermadi");
  }

  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;
    throw new CatalogError(res.status, body?.error?.message ?? `HTTP ${res.status}`);
  }

  return (await res.json()) as T;
}

const SORTS = ["featured", "new", "price-asc", "price-desc"] as const;
export type SortKey = (typeof SORTS)[number];

export const parseSort = (value: unknown): SortKey =>
  SORTS.includes(value as SortKey) ? (value as SortKey) : "featured";

type SearchParamsLike = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/**
 * URL parametrlarini API so'roviga aylantiradi.
 *
 * Faqat ma'lum kalitlar o'tadi va noto'g'ri `sort` jimgina standart qiymatga
 * tushadi: backend noto'g'ri qiymatga 422 beradi, lekin /shop?sort=xyz
 * havolasi sahifani buzmasligi kerak.
 */
export function buildProductQuery(
  sp: SearchParamsLike,
  overrides: Record<string, string | number | undefined> = {},
): string {
  const qs = new URLSearchParams();

  for (const key of ["q", "category", "size", "color", "min", "max"] as const) {
    const value = one(sp[key])?.trim();
    if (value) qs.set(key, value);
  }

  qs.set("sort", parseSort(one(sp.sort)));

  const page = Number(one(sp.page));
  if (Number.isFinite(page) && page > 1) qs.set("page", String(Math.floor(page)));

  for (const [key, value] of Object.entries(overrides)) {
    if (value === undefined) qs.delete(key);
    else qs.set(key, String(value));
  }

  return qs.toString();
}

export const getProducts = (query = "") =>
  get<{ products: CatalogProduct[]; pagination: Pagination }>(
    query ? `/api/products?${query}` : "/api/products",
  );

/** Mahsulot topilmasa `null` qaytaradi — sahifa notFound() chaqirishi uchun. */
export async function getProduct(id: string) {
  try {
    return await get<{ product: CatalogProduct; related: CatalogProduct[] }>(
      `/api/products/${encodeURIComponent(id)}`,
    );
  } catch (err) {
    if (err instanceof CatalogError && err.status === 404) return null;
    throw err;
  }
}

export const getCategories = () =>
  get<{ categories: CategoryInfo[]; total: number }>("/api/categories");

export const getFilters = () => get<FilterOptions>("/api/filters");
