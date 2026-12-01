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

/**
 * Backend'da hali yo'q yagona maydon.
 *
 * Telefon bu yerdan olib tashlandi — u asosiy manzil bilan birga serverdan
 * keladi. O'lchamni esa `/api/me` bermaydi, shuning uchun hozircha shu yerda.
 */
export const accountProfile = {
  preferredSize: "S / US 4",
};
