/**
 * Ko'rsatish yordamchisi.
 *
 * Bu fayl oldin savat qatorlarini yasab, narx, soliq va yetkazish pulini
 * brauzerda hisoblardi — ya'ni DevTools'da `TAX_RATE` ni 0 qilib qo'yish
 * mumkin edi. Hisob backend'ga ko'chdi (backend: `src/lib/pricing.ts`),
 * shuning uchun bu yerda faqat formatlash qoldi.
 *
 * Savat tiplari endi `@/lib/cart` da.
 */

// $248 yoki $42.72: butun son bo'lsa kasrsiz
export const money = (n: number) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;
