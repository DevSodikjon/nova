import { product } from "./products";

/**
 * Hisob sahifasidagi uch kartaning kaliti va yorlig'i.
 *
 * Sonlar backend'dan keladi — buyurtma va manzil soni `useMe` dagi `stats`
 * dan, wishlist soni shop kontekstidan. Shu sababli bu ro'yxatda qattiq
 * yozilgan `value`/`note` qolmadi: ular eskirgan raqamlarni ko'rsatardi.
 */
export const accountStats = [
  { key: "orders", label: "Active orders" },
  { key: "saved", label: "Saved pieces" },
  { key: "addresses", label: "Saved addresses" },
] as const;

/** Backend'da hali yo'q maydonlar — `/api/me` telefon va o'lchamni bermaydi. */
export const accountProfile = {
  phone: "(917) 555-0138",
  preferredSize: "S / US 4",
};

/** Buyurtmalar hali backend'ga ulanmagan — vaqtinchalik sinov ma'lumoti. */
export const recentOrder = {
  id: "NVA-10482",
  status: "In transit",
  placedAt: "Sep 29, 2026",
  delivery: "Oct 5–7",
  total: 576.72,
  items: product.slice(0, 3).map((p) => p.id),
};
