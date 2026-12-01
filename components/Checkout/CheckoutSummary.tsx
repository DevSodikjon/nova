import Image from "next/image";
import Link from "next/link";
import { money } from "@/lib/card";
import type { CartLine, CartTotals } from "@/lib/cart";
import { ChatIcon, LockIcon, RefreshIcon, ShieldIcon } from "./icons";

type CheckoutSummaryProps = {
  lines: CartLine[];
  totals: CartTotals;
  onPlaceOrder: () => void;
  /** So'rov ketyapti — tugma ikki marta bosilmasin */
  submitting: boolean;
  /** Server rad etgan sabab (zaxira tugashi, mahsulot sotuvdan chiqishi) */
  error: string | null;
  disabled: boolean;
};

const trust = [
  { icon: <ShieldIcon />, text: "Payments secured with 256-bit encryption" },
  { icon: <RefreshIcon />, text: "30-day returns on eligible pieces" },
  { icon: <ChatIcon />, text: "Client care available 8am–8pm EST" },
];

export default function CheckoutSummary({
  lines,
  totals,
  onPlaceOrder,
  submitting,
  error,
  disabled,
}: CheckoutSummaryProps) {
  return (
    <aside id="order-summary" className="h-fit rounded-sm border border-black/10 bg-[#fdfcf9] p-6 lg:sticky lg:top-24 ">
      <div className="flex items-start justify-between ">
        <h2 className="text-2xl font-medium text-black">Your order</h2>
        <Link href="/cart" className="text-xs text-[#6b6b63] underline underline-offset-4">
          Edit cart
        </Link>
      </div>

      <ul className="mt-6 flex flex-col gap-5">
        {lines.map((line) => (
          <li key={line.variantId} className="flex items-center gap-4">
            <div className="relative h-16 w-14 shrink-0">
              <div className="relative h-full w-full overflow-hidden rounded-sm">
                <Image src={line.image} alt={line.alt} fill sizes="56px" className="object-cover" />
              </div>
              <span className="absolute -left-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#1c1c1a] text-[10px] font-semibold text-white">
                {line.qty}
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-black">{line.name}</p>
              <p className="text-xs text-[#9a9a92]">
                {line.size} · {line.color}
              </p>
            </div>

            <span className="text-sm text-black">{money(line.lineTotal)}</span>
          </li>
        ))}
      </ul>

      <dl className="mt-6 flex flex-col gap-3 border-t border-black/10 pt-6 text-sm">
        <div className="flex items-center justify-between">
          <dt className="text-[#6b6b63]">Subtotal</dt>
          <dd className="font-semibold text-black">{money(totals.subtotal)}</dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-[#6b6b63]">Shipping</dt>
          <dd className="font-semibold text-black">{totals.shipping === 0 ? "Complimentary" : money(totals.shipping)}</dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-[#6b6b63]">Estimated tax</dt>
          <dd className="font-semibold text-black">{money(totals.tax)}</dd>
        </div>
      </dl>

      <div className="mt-6 flex items-baseline justify-between border-t border-black/10 pt-6">
        <span className="text-lg font-semibold text-black">Total</span>
        <span className="text-2xl font-semibold text-black">{money(totals.total)}</span>
      </div>

      {error && (
        <p role="alert" className="mt-6 rounded-sm bg-[#f8e8e4] px-4 py-3 text-sm text-[#8a2d1c]">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={onPlaceOrder}
        disabled={submitting || disabled}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-sm bg-[#1c1c1a] py-4 text-sm text-white transition hover:bg-black/85 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Placing order…" : "Place order"}
        {!submitting && <LockIcon size={14} />}
      </button>

      <p className="mt-4 text-center text-xs text-[#9a9a92]">
        By placing your order, you agree to NOVA&apos;s terms and privacy policy.
      </p>

      <ul className="mt-5 flex flex-col gap-2 text-xs text-[#6b6b63]">
        {trust.map((t) => (
          <li key={t.text} className="flex items-center gap-2">
            <span className="text-[#3c5048]">{t.icon}</span>
            {t.text}
          </li>
        ))}
      </ul>
    </aside>
  );
}