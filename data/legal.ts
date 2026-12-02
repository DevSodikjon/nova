/**
 * Maxfiylik siyosati va foydalanish shartlari matni.
 *
 * DIQQAT: matn loyihaning HAQIQIY xatti-harakatini tasvirlaydi — qanday
 * ma'lumot yig'ilishi, qayerda saqlanishi va nima saqlanmasligi kodga
 * qarab yozilgan. Lekin bu yuridik hujjat emas: mahsulot haqiqatan
 * sotila boshlasa, yurist ko'rib chiqishi va yetishmayotgan majburiy
 * bandlarni (hududga qarab GDPR/CCPA, qaytarish siyosati, nizolarni hal
 * qilish) qo'shishi kerak.
 *
 * Kod o'zgarsa matn ham o'zgarishi shart. Masalan analitika qo'shilsa,
 * "biz kuzatuvchi ishlatmaymiz" degan jumla yolg'onga aylanadi.
 */

export type LegalSection = {
  heading: string;
  paragraphs: string[];
  /** Ixtiyoriy ro'yxat — paragraflardan keyin chiqadi */
  bullets?: string[];
};

export type LegalDocument = {
  title: string;
  intro: string;
  updated: string;
  sections: LegalSection[];
};

export const privacyPolicy: LegalDocument = {
  title: "Privacy",
  updated: "December 2, 2026",
  intro:
    "This page explains what NOVA stores when you shop with us, where it is kept, and what we deliberately never collect.",
  sections: [
    {
      heading: "What we collect",
      paragraphs: [
        "We only store what an order actually needs. Nothing on this site is collected for advertising.",
      ],
      bullets: [
        "Account: your email address and the name you enter in Settings.",
        "Shipping: addresses you save or enter at checkout, including a phone number if you provide one.",
        "Shopping: the pieces in your cart and wishlist, so they follow you between devices.",
        "Orders: a copy of each order — items, prices, delivery method and the shipping address as it was at the time of purchase.",
      ],
    },
    {
      heading: "What we never collect",
      paragraphs: [
        "Your password is handled by our authentication provider and never reaches our servers. We cannot read it or recover it; a reset link is the only way back in.",
        "Full card numbers, expiry dates and security codes are never sent to us and are never stored. An order keeps at most the card brand and the last four digits, so you can recognise which card you used.",
        "We do not run advertising trackers or third-party analytics on this site.",
      ],
    },
    {
      heading: "Where your data is kept",
      paragraphs: [
        "The storefront is served from Netlify, the API runs on Render, and the database is a managed Postgres instance hosted in the Asia Pacific (Singapore) region. Sign-in is handled by Google Firebase Authentication.",
        "Data moves between your browser and our API over HTTPS only.",
      ],
    },
    {
      heading: "How long we keep it",
      paragraphs: [
        "Cart and wishlist entries stay until you remove them. Orders are kept as a record of the purchase — they are not deleted when a product is discontinued, because you should still be able to read what you bought.",
      ],
    },
    {
      heading: "Your choices",
      paragraphs: [
        "You can read and change most of your data yourself: your name in Settings, your addresses in Saved Addresses, your cart and wishlist from any page.",
        "If you want your account and its data removed, contact us and we will delete it. Orders may be retained where we are required to keep purchase records.",
      ],
    },
    {
      heading: "Changes to this page",
      paragraphs: [
        "If what we collect changes, this page changes with it, and the date above is updated.",
      ],
    },
  ],
};

export const termsOfUse: LegalDocument = {
  title: "Terms",
  updated: "December 2, 2026",
  intro:
    "These terms cover using the NOVA storefront and placing an order. Please read them before you check out.",
  sections: [
    {
      heading: "Your account",
      paragraphs: [
        "You need an account to save pieces, keep a cart across devices and place an order. Keep your sign-in details to yourself — anything done through your account is treated as done by you.",
        "Give us an email address you can actually receive mail at. Order confirmations and delivery updates go there.",
      ],
    },
    {
      heading: "Prices and availability",
      paragraphs: [
        "Prices are shown in US dollars and are calculated on our servers at the moment you order. The price you are charged is the one returned when the order is placed, not the one your browser was showing — this protects you as much as us.",
        "Stock is limited and is reserved only when an order completes. If a piece sells out while it is in your cart, we will tell you before the order goes through rather than after.",
      ],
    },
    {
      heading: "Orders",
      paragraphs: [
        "An order is a request to buy. We may decline it if a piece is unavailable, if the delivery address cannot be served, or if we suspect fraud.",
        "Once an order is placed you can follow its progress in your account. Estimated delivery dates are estimates, not guarantees.",
      ],
    },
    {
      heading: "Returns",
      paragraphs: [
        "Eligible pieces can be returned within 30 days of delivery, unworn and with tags attached. The return window for each order is shown on the order page.",
      ],
    },
    {
      heading: "Using this site",
      paragraphs: [
        "The designs, photography and text on this site belong to NOVA. Please do not copy them for commercial use.",
        "Do not try to break, overload or scrape the site, or to access another person's account.",
      ],
    },
    {
      heading: "Changes",
      paragraphs: [
        "We may update these terms. The version in force is the one published here on the day you place your order, with the date shown above.",
      ],
    },
  ],
};
