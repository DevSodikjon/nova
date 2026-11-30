"use client";

import AccountShell from "@/components/Account/accountShell";
import WishlistView from "@/components/Account/wshlistView";
import { useShop } from "@/context/shopContext";

export default function WishlistPage() {
  const { wishlistItems, toggleWishlist, addToCart, ready, busy, error, reload } = useShop();

  // Kartalar endi serverdan: narx va zaxira katalogdagi haqiqiy qiymat.
  // Oldin statik `data/products.ts` dan o'qilardi, ya'ni narx eskirgan
  // bo'lishi mumkin edi.
  const available = wishlistItems.filter((p) => p.inStock);

  /** Birinchi zaxirasi bor variantni savatga qo'shadi. */
  function addOne(productId: string) {
    const product = wishlistItems.find((p) => p.id === productId);
    const variant = product?.variants.find((v) => v.stock > 0);
    if (!variant) return Promise.resolve(false);
    // variantId bilan yuboramiz — rang/o'lcham matnini qayta izlash kerak emas
    return addToCart({ variantId: variant.id });
  }

  /**
   * Hammasini ketma-ket qo'shadi.
   *
   * Parallel yubormaymiz: har javob savat holatini butunlay almashtiradi,
   * ya'ni bir vaqtda ketgan so'rovlardan oxirgisi g'olib bo'lib, oldingilari
   * ko'rinmay qolardi.
   */
  async function addAllAvailable() {
    for (const product of available) {
      await addOne(product.id);
    }
  }

  if (!ready) return null;

  if (error && wishlistItems.length === 0) {
    return (
      <AccountShell title="Wishlist" subtitle="Your saved pieces.">
        <div className="rounded-sm border border-black/10 bg-[#fdfcf9] p-8 text-center">
          <p className="text-sm text-[#6b6b63]">{error}</p>
          <button
            type="button"
            onClick={reload}
            className="mt-4 rounded-sm bg-[#1c1c1a] px-6 py-3 text-sm text-white transition hover:bg-black/85"
          >
            Try again
          </button>
        </div>
      </AccountShell>
    );
  }

  return (
    <AccountShell
      title="Wishlist"
      subtitle={`${wishlistItems.length} ${wishlistItems.length === 1 ? "piece" : "pieces"} saved · your edit stays with you.`}
      right={
        wishlistItems.length > 0 && (
          <button
            type="button"
            onClick={addAllAvailable}
            disabled={available.length === 0 || busy}
            className="w-fit rounded-sm border border-black/15 bg-white px-6 py-3 text-sm text-black transition hover:bg-black/5 disabled:opacity-50"
          >
            Add all available to cart
          </button>
        )
      }
    >
      <WishlistView
        items={wishlistItems}
        busy={busy}
        onRemove={toggleWishlist}
        onAddToCart={addOne}
      />
    </AccountShell>
  );
}
