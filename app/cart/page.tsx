"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useShop } from "@/context/shopContext";
import CartList from "@/components/Cards/CardList";
import OrderSummary from "@/components/Cards/OrderSummary";
import CartPerks from "@/components/Cards/CardPerks";
import EmptyCart from "@/components/Cards/EmptyCard";

/** Server bergan muammo kodini odam o'qiydigan matnga aylantiradi. */
function issueText(issue: string, name: string, stock: number) {
  if (issue === "UNAVAILABLE") return `${name} is no longer available.`;
  if (issue === "OUT_OF_STOCK") return `${name} is out of stock.`;
  return `${name}: only ${stock} left — reduce the quantity to continue.`;
}

export default function CardPage() {
  const { user } = useAuth();
  const { cart, ready, error, busy, reload, setCartQty, removeFromCart } = useShop();

  if (!ready) return null; // ma'lumot yuklanguncha hech narsa ko'rsatmaydi

  // Savat endi serverda: u javob bermasa, bo'sh savat ko'rsatish yolg'on
  // bo'lardi — odam "savatim yo'qolgan" deb o'ylaydi
  if (error && !cart) {
    return (
      <div className="bg-[#f4f1ea] py-16 sm:py-24">
        <div className="container text-center">
          <h1 className="text-3xl font-light text-black">Your cart could not be loaded</h1>
          <p className="mt-3 text-sm text-[#6b6b63]">{error}</p>
          <button
            type="button"
            onClick={reload}
            className="mt-6 rounded-sm bg-[#1c1c1a] px-6 py-3.5 text-sm text-white transition hover:bg-black/85"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  const lines = cart?.items ?? [];
  const itemCount = cart?.count ?? 0;

  return (
    <div className="bg-[#f4f1ea] py-8 sm:py-12">
      <div className="container">
        <nav className="flex items-center gap-2 text-sm text-[#6b6b63]">
          <Link href="/" className="hover:text-black">Home</Link>
          <span>/</span>
          <span className="font-medium text-black">Your cart</span>
        </nav>

        <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-4xl font-light text-black sm:text-5xl">Your cart</h1>
            {itemCount > 0 && (
              <p className="mt-2 text-[#6b6b63]">
                {itemCount} {itemCount === 1 ? "item" : "items"} · saved to your account
              </p>
            )}
          </div>

          {itemCount > 0 && (
            <p className="flex items-center gap-2 text-xs font-semibold text-[#3c5048]">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="5" y="11" width="14" height="10" rx="2" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" />
              </svg>
              Secure checkout
            </p>
          )}
        </div>

        {lines.length === 0 ? (
          <EmptyCart signedIn={Boolean(user)} />
        ) : (
          <>
            {/* Amal yiqilsa (masalan zaxira tugagan bo'lsa) server xabari shu yerda */}
            {error && (
              <p className="mt-6 bg-[#f7e3e3] px-5 py-4 text-sm text-red-700">{error}</p>
            )}

            {/* Serverda aniqlangan muammolar: checkout shular tuzatilmaguncha yopiq */}
            {cart && cart.issues.length > 0 && (
              <div className="mt-6 bg-[#f7e3e3] p-5 text-red-700">
                <p className="text-sm font-semibold">
                  {cart.issues.length === 1
                    ? "One item needs your attention"
                    : `${cart.issues.length} items need your attention`}
                </p>
                <ul className="mt-2 flex flex-col gap-1 text-sm">
                  {cart.issues.map((i) => (
                    <li key={i.variantId}>{issueText(i.issue, i.name, i.stock)}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px] lg:items-start">
              <div className="flex flex-col gap-8">
                <CartList
                  lines={lines}
                  busy={busy}
                  onQtyChange={setCartQty}
                  onRemove={removeFromCart}
                />
                {cart && <CartPerks freeShippingThreshold={cart.totals.freeShippingThreshold} />}
              </div>

              {cart && <OrderSummary totals={cart.totals} checkoutReady={cart.checkoutReady} />}
            </div>

            <div className="mt-10 flex items-start gap-3 bg-[#efe6cf] p-5 text-[#6b5a1f]">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="mt-0.5 shrink-0">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 16v-5M12 8h.01" />
              </svg>
              <div>
                <p className="text-sm font-semibold">Your selections are not held until checkout</p>
                <p className="text-sm">Popular sizes can move quickly. Complete checkout to confirm availability.</p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
