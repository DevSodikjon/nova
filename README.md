# Nova — frontend

Nova onlayn do'konining web mijozi: katalog, mahsulot sahifasi, savat,
checkout va foydalanuvchi kabineti. Next.js App Router'da yozilgan, ma'lumotni
alohida Nova backend'idan (REST) oladi.

## Stack

| | |
|---|---|
| Framework | Next.js 16 (App Router), React 19 |
| Til | TypeScript |
| Stillar | Tailwind CSS v4, ba'zi joyda SCSS modullari |
| Auth | Firebase Authentication (email/parol) |
| Deploy | Netlify (`netlify.toml`) |

## Ishga tushirish

Backend alohida repoda va odatda `http://localhost:4000` da turadi — katalog
sahifalari shunga qarab ishlaydi.

```bash
npm install
npm run dev     # http://localhost:3000
```

`.env.local` fayli kerak:

```bash
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
NEXT_PUBLIC_API_URL=http://localhost:4000
```

Boshqa buyruqlar:

```bash
npm run build       # production build
npm run lint        # eslint
npx tsc --noEmit    # tiplarni tekshirish
```

## Struktura

```
app/           route'lar (App Router): shop, productDetails/[id],
               categories, cart, checkout, account/*, login, register, about
components/    bo'limlar bo'yicha UI komponentlari
sections/      sahifa bo'limlari (Home, Shop)
context/       AuthContext (Firebase), shopContext (savat, wishlist)
lib/           API klientlari va biznes-mantiq
data/          statik kontent (navigatsiya, about matnlari) va hali
               ko'chirilmagan mock ma'lumot (products.ts, orders.ts, ...)
public/Images/ rasmlar
```

### `lib/` dagi ikki API klienti

- **`lib/catalog.ts`** — ommaviy katalog endpointlari (`/api/products`,
  `/api/categories`, `/api/filters`). Token kerak emas, shuning uchun server
  komponentlarida ham ishlaydi. Zaxira va narx o'zgaruvchan bo'lgani uchun
  so'rovlar `cache: "no-store"`.
- **`lib/api.ts`** — token talab qiladigan endpointlar (`/api/me`, `/api/cart`,
  `/api/wishlist`). Firebase ID tokenini `Authorization` header'iga qo'yadi,
  shuning uchun faqat brauzerda ishlaydi. Ustiga qurilgan klientlar:
  `lib/me.ts`, `lib/cart.ts`, `lib/wishlist.ts`.

## Ma'lumot qayerdan keladi

Loyiha statik ma'lumotdan backend'ga ko'chirilmoqda, hozir ikkisi aralash:

| Qism | Manba |
|---|---|
| Shop, mahsulot sahifasi, kategoriyalar, home'dagi mahsulotlar | backend (`lib/catalog.ts`) |
| Account: foydalanuvchi va manzillar | backend (`lib/me.ts`) |
| Savat va summa (soliq, yetkazish, jami) | backend (`lib/cart.ts`) |
| Wishlist | backend (`lib/wishlist.ts`) |
| Account: telefon, o'lcham kabi detallar | statik `data/account.ts` |
| Buyurtmalar tarixi | statik `data/orders.ts`, `data/products.ts` |
| Checkout: yetkazish variantlari ro'yxati | statik `data/checkout.ts` |

Qolgan ish — buyurtmalar: checkout formasi to'ldiriladi, lekin "Place order"
hali serverga bormaydi va buyurtmalar tarixi mock ma'lumotdan o'qiladi.

## Savat va wishlist

Ikkisi ham serverda, foydalanuvchiga bog'langan. Oldin `localStorage`da edi:
boshqa qurilmada yo'q, brauzerda tahrirlanadigan, va narx `lib/card.ts` da
brauzerda hisoblanardi.

**Narxni server aytadi.** `cart.totals` (subtotal, soliq, yetkazish, jami)
server javobidan olinadi; `lib/card.ts` da faqat `money()` formatlagichi
qoldi. Mijoz tanasida `unitPrice` yuborsa, backend uni tashlab yuboradi.

**Qator kaliti — `variantId`.** Eski `(productId, color, size)` formatini ham
backend tushunadi, shuning uchun `localStorage`dagi savat `POST /api/cart/merge`
bilan to'g'ridan-to'g'ri ko'chadi — konvertor kerak emas.

**Ko'chirish bir marta bo'ladi.** `shopContext` login'dan keyin
`nova:<uid>:cart` va `nova:<uid>:wishlist` kalitlarini serverga yuboradi va
kalitni o'chiradi: ma'lumotning o'zi "ko'chirildi" belgisi. Tarmoq uzilsa,
keyingi kirishda qayta urinadi.

**Muammolar checkout'ni to'xtatadi.** Mahsulot sotuvdan chiqsa yoki zaxira
kamaysa, server qatorga `issue` beradi va `checkoutReady: false` qiladi —
savat sahifasida qizil banner chiqadi, "Proceed to checkout" o'chadi.

## Eslatma

`AGENTS.md` va `CLAUDE.md` fayllarini `next dev` o'zi yozadi va o'chirilsa
qayta yaratadi — commit'da qoldirib ketish normal.
