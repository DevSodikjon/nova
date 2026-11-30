/**
 * Savat API klienti.
 *
 * Savat endi serverda turadi. Oldin `localStorage`da edi va narx brauzerda
 * hisoblanardi (`lib/card.ts`) — ya'ni foydalanuvchi ham miqdorni, ham summani
 * o'zgartira olardi. Endi bu fayl faqat "nima xohlayman"ni yuboradi,
 * "qancha turadi"ni server aytadi.
 */

import { apiGet, apiSend } from "@/lib/api";

/** Bir qatorda maksimal miqdor — backend'dagi MAX_QTY_PER_LINE bilan bir xil. */
export const MAX_QTY_PER_LINE = 99;

/**
 * Qator bilan nima muammo borligi (server aytadi).
 *
 * `null` — hammasi joyida. Qolganlari checkout'ni to'xtatadi, lekin qatorni
 * savatdan o'chirmaydi: foydalanuvchi o'zi ko'rib qaror qilsin.
 */
export type CartIssue = "UNAVAILABLE" | "OUT_OF_STOCK" | "QTY_EXCEEDS_STOCK" | null;

export type CartLine = {
  /** Qator kaliti. Oldin (productId, color, size) uchligi ishlatilardi. */
  variantId: string;
  productId: string;
  name: string;
  category: string;
  categoryName: string;
  image: string;
  alt: string;
  color: string;
  colorHex: string;
  size: string;
  qty: number;
  unitPrice: number;
  lineTotal: number;
  stock: number;
  /** Miqdor tanlagichi qayerda to'xtashi kerak: min(zaxira, 99) */
  maxQty: number;
  issue: CartIssue;
  addedAt: string;
};

export type CartTotals = {
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  freeShippingThreshold: number;
  /** Bepul yetkazishgacha qancha qolgani — serverda hisoblanadi */
  amountToFreeShipping: number;
};

export type CartProblem = {
  variantId: string;
  name: string;
  issue: Exclude<CartIssue, null>;
  qty: number;
  stock: number;
};

export type Cart = {
  items: CartLine[];
  /** Jami dona soni (navbar'dagi raqam) */
  count: number;
  totals: CartTotals;
  issues: CartProblem[];
  /** Bo'sh emas va bitta ham muammo yo'q */
  checkoutReady: boolean;
};

/** Natija: so'ralgan miqdor zaxiraga sig'maganda server kamaytiradi. */
export type CartWriteResult = {
  variantId: string;
  qty: number;
  adjusted: boolean;
  requestedQty: number;
  stock: number;
};

/**
 * Variantga ishora qilishning ikki yo'li — ikkisini ham backend tushunadi.
 *
 * `variantId` — asosiy yo'l. `productId + color + size` esa frontend'ning eski
 * savat formati; `localStorage`dagi qolgan savatni ko'chirishda shu ishlatiladi.
 */
export type VariantRef =
  | { variantId: string }
  | { productId: string; color: string; size: string };

export type AddItemInput = VariantRef & { qty?: number };

type CartResponse = { cart: Cart };
type CartWriteResponse = { cart: Cart; result: CartWriteResult };

export const getCart = () => apiGet<CartResponse>("/api/cart");

/** Qo'shadi. Qator allaqachon bo'lsa miqdor qo'shiladi (ustiga yozilmaydi). */
export const addCartItem = (input: AddItemInput) =>
  apiSend<CartWriteResponse>("POST", "/api/cart", { qty: 1, ...input });

/** Miqdorni belgilaydi. O'chirish uchun `removeCartItem` ishlatiladi. */
export const setCartItemQty = (variantId: string, qty: number) =>
  apiSend<CartWriteResponse>("PATCH", `/api/cart/${encodeURIComponent(variantId)}`, { qty });

export const removeCartItem = (variantId: string) =>
  apiSend<CartResponse>("DELETE", `/api/cart/${encodeURIComponent(variantId)}`);

export const clearCart = () => apiSend<CartResponse>("DELETE", "/api/cart");

export type CartMergeResult = CartResponse & {
  merged: number;
  skipped: { ref: unknown; reason: string; code: string }[];
};

/**
 * `localStorage`dagi savatni serverga ko'chiradi (login'dan keyin bir marta).
 *
 * Yaroqsiz qator butun so'rovni yiqitmaydi — `skipped` da nima o'tmagani
 * aytiladi, qolgani ko'chadi.
 */
export const mergeCart = (items: AddItemInput[]) =>
  apiSend<CartMergeResult>("POST", "/api/cart/merge", { items });
