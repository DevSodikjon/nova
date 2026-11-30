import type { CartLine } from "@/lib/cart";
import CartItemRow from "./CardItemRow";

type CartListProps = {
  lines: CartLine[];
  onQtyChange: (variantId: string, qty: number) => void;
  onRemove: (variantId: string) => void;
  /** So'rov ketayotganda tugmalar bloklanadi */
  busy?: boolean;
};

export default function CardList({ lines, onQtyChange, onRemove, busy = false }: CartListProps) {
  return (
    <div>
      <div className="hidden grid-cols-[1fr_150px_90px] gap-8 border-b border-black/10 pb-3 text-[11px] font-semibold uppercase tracking-widest text-[#6b6b63] sm:grid">
        <span>Product</span>
        <span className="text-center">Quantity</span>
        <span className="text-right">Price</span>
      </div>

      <ul className="divide-y divide-black/10">
        {lines.map((line) => (
          // Qator kaliti — variantId. Oldin (productId|color|size) uchligi edi.
          <CartItemRow
            key={line.variantId}
            line={line}
            busy={busy}
            onQtyChange={(qty) => onQtyChange(line.variantId, qty)}
            onRemove={() => onRemove(line.variantId)}
          />
        ))}
      </ul>
    </div>
  );
}
