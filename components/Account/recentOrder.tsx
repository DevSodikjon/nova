"use client";

import Image from "next/image";
import Link from "next/link";
import { money } from "@/lib/card";
import { estimatedText, formatDate, statusBadge, useOrders } from "@/lib/orders";

export default function RecentOrder() {
  const { orders, loading } = useOrders();

  if (loading) {
    return <div className="h-44 animate-pulse rounded-sm border border-black/10 bg-[#fdfcf9]" />;
  }

  // Backend yangisini birinchi qilib beradi
  const order = orders?.[0];
  if (!order) return null;

  const estimated = estimatedText(order, "short");

  return (
    <section className="rounded-sm border border-black/10 bg-[#fdfcf9] p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#6b6b63]">Recent order</p>
          <h2 className="mt-1 text-2xl font-light text-black">{order.id}</h2>
        </div>
        <span className="rounded-full bg-[#dfe8e2] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#3c5048]">
          {statusBadge[order.status]}
        </span>
      </div>

      <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex gap-2">
            {order.items.slice(0, 3).map((line) => (
              <div
                key={line.variantId ?? `${line.productId}|${line.color}|${line.size}`}
                className="relative h-16 w-16 shrink-0 overflow-hidden rounded-sm bg-[#f4f1ea]"
              >
                {line.image && (
                  <Image src={line.image} alt={line.name} fill sizes="64px" className="object-cover" />
                )}
              </div>
            ))}
          </div>

          <div className="text-sm text-[#6b6b63]">
            <p>
              Placed {formatDate(order.placedAt, { month: "short", day: "numeric", year: "numeric" })} ·{" "}
              {order.count} {order.count === 1 ? "item" : "items"}
            </p>
            {estimated && <p className="text-black">Estimated delivery {estimated}</p>}
            <p>Total {money(order.totals.total)}</p>
          </div>
        </div>

        <Link
          href={`/account/orders/${order.id}`}
          className="w-fit rounded-sm border border-black/20 bg-white px-8 py-3 text-sm text-black transition hover:bg-black/5"
        >
          View order
        </Link>
      </div>
    </section>
  );
}
