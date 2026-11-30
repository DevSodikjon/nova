import Image from "next/image";
import Link from "next/link";
import QuantityStepper from "@/components/Products/QuantityStepper";
import { money } from "@/lib/card";
import type { CartLine } from "@/lib/cart";

type CartItemRowProps = {
  line: CartLine;
  onQtyChange: (qty: number) => void;
  onRemove: () => void;
  busy?: boolean;
};

/**
 * Zaxira holati matni.
 *
 * `issue` serverdan keladi — oldin bu chegara (`stock <= 3`) brauzerda
 * tekshirilardi va o'zgartirib bo'lardi.
 */
function stockInfo(line: CartLine) {
  if (line.issue === "UNAVAILABLE") {
    return { text: "No longer available", className: "text-red-600" };
  }
  if (line.issue === "OUT_OF_STOCK") {
    return { text: "Out of stock", className: "text-red-600" };
  }
  if (line.issue === "QTY_EXCEEDS_STOCK") {
    return { text: `Only ${line.stock} left — reduce the quantity`, className: "text-red-600" };
  }
  if (line.stock <= 3) {
    return { text: `Only ${line.stock} left`, className: "text-[#8a6d1f]" };
  }
  return { text: "In stock", className: "text-[#3c5048]" };
}

export default function CardItemRow({ line, onQtyChange, onRemove, busy = false }: CartItemRowProps) {
  const stock = stockInfo(line);
  const sizeLabel = line.size.toLowerCase() === "one size" ? "One size" : `Size ${line.size}`;
  const buyable = line.issue !== "UNAVAILABLE" && line.issue !== "OUT_OF_STOCK";

  return (
    <li className="grid gap-4 py-6 sm:grid-cols-[1fr_150px_90px] sm:items-center sm:gap-8">
      <div className="flex gap-4">
        <Link
          href={`/productDetails/${line.productId}`}
          className="relative block h-36 w-28 shrink-0 overflow-hidden rounded-sm"
        >
          <Image src={line.image} alt={line.alt} fill sizes="112px" className="object-cover" />
        </Link>

        <div className="flex min-w-0 flex-col justify-center">
          <Link
            href={`/productDetails/${line.productId}`}
            className="text-lg font-light text-black hover:underline"
          >
            {line.name}
          </Link>
          <p className="mt-1 text-sm text-[#9a9a92]">
            {sizeLabel} · {line.color}
          </p>
          <p className={`mt-2 text-xs font-semibold ${stock.className}`}>{stock.text}</p>
          <button
            type="button"
            onClick={onRemove}
            disabled={busy}
            className="mt-2 w-fit text-xs text-[#6b6b63] underline-offset-4 hover:underline disabled:opacity-50"
          >
            Remove
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between sm:justify-center">
        {buyable ? (
          // maxQty = min(zaxira, 99) — serverda hisoblanadi
          <QuantityStepper value={line.qty} onChange={onQtyChange} max={line.maxQty} disabled={busy} />
        ) : (
          <span className="text-sm text-[#9a9a92]">Qty {line.qty}</span>
        )}
        <span className="text-base text-black sm:hidden">{money(line.lineTotal)}</span>
      </div>

      <p className="hidden text-right text-base text-black sm:block">{money(line.lineTotal)}</p>
    </li>
  );
}
