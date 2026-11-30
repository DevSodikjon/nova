export type DeliveryId = "standard" | "express" | "next-day";

export type DeliveryOption = {
  id: DeliveryId;
  label: string;
  price: number; // standard uchun: bepul chegaradan past bo'lganda to'lanadigan summa
  minDays: number;
  maxDays: number;
};

/**
 * Standart yetkazish narxi — backend'dagi `SHIPPING_FEE` bilan bir xil
 * bo'lishi kerak.
 *
 * DIQQAT: bu savat summasi EMAS. Savatning subtotal/soliq/jami qiymatlari
 * har doim serverdan keladi. Bu yerdagi raqamlar — tanlov ro'yxatini
 * ko'rsatish uchun. Buyurtma endpointi yozilganda ro'yxat backend'ga
 * ko'chadi va narx mijoz tanlagan variantdan emas, serverdagi ro'yxatdan
 * olinadi.
 */
const STANDARD_SHIPPING_FEE = 15;

export const deliveryOptions: DeliveryOption[] = [
  { id: "standard", label: "Standard delivery", price: STANDARD_SHIPPING_FEE, minDays: 5, maxDays: 7 },
  { id: "express", label: "Express delivery", price: 18, minDays: 2, maxDays: 3 },
  { id: "next-day", label: "Next-day delivery", price: 28, minDays: 1, maxDays: 1 },
];
