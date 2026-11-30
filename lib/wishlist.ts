/**
 * Saqlanganlar (wishlist) API klienti.
 *
 * Oldin `localStorage`da slug ro'yxati turardi va kartalar statik
 * `data/products.ts` dan o'qilardi. Endi ikkisi ham serverdan keladi:
 * ro'yxat foydalanuvchiga bog'langan, kartalar esa katalogdagi haqiqiy
 * narx va zaxira bilan.
 */

import { apiGet, apiSend } from "@/lib/api";
import type { CatalogProduct } from "@/lib/catalog";

/** Katalog mahsuloti + qachon saqlangani. */
export type WishlistItem = CatalogProduct & { addedAt: string };

export type Wishlist = {
  items: WishlistItem[];
  /** Faqat slug'lar — har kartadagi yurakcha holati uchun */
  ids: string[];
  count: number;
};

type WishlistResponse = { wishlist: Wishlist };

export const getWishlist = () => apiGet<WishlistResponse>("/api/wishlist");

/** Ikki marta chaqirilsa xato bermaydi (server upsert qiladi). */
export const addWishlistItem = (productId: string) =>
  apiSend<WishlistResponse>("POST", "/api/wishlist", { productId });

export const removeWishlistItem = (productId: string) =>
  apiSend<WishlistResponse>("DELETE", `/api/wishlist/${encodeURIComponent(productId)}`);

export type WishlistMergeResult = WishlistResponse & {
  merged: number;
  skipped: string[];
};

export const mergeWishlist = (productIds: string[]) =>
  apiSend<WishlistMergeResult>("POST", "/api/wishlist/merge", { productIds });
