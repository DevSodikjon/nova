"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import AccountShell from "@/components/Account/accountShell";
import { money } from "@/lib/card";
import { estimatedText, formatDate, statusBadge, useOrders, type Order } from "@/lib/orders";

function OrderCard({ order }: { order: Order }) {
  const estimated = estimatedText(order, "short");

  // Yetkazilgan bo'lsa haqiqiy sana, aks holda taxminiy oraliq
  const deliveryText =
    order.status === "delivered" && order.timeline.delivered
      ? `Delivered ${formatDate(order.timeline.delivered, { month: "short", day: "numeric" })}`
      : estimated
        ? `Estimated delivery ${estimated}`
        : order.delivery.label;

  return (
    <article className="rounded-sm border border-black/10 bg-[#fdfcf9] p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-[#6b6b63]">Order number</p>
          <h2 className="mt-1 text-2xl font-light text-black">{order.id}</h2>
          <p className="mt-1 text-xs text-[#6b6b63]">
            Placed {formatDate(order.placedAt, { month: "long", day: "numeric", year: "numeric" })}
          </p>
        </div>
        <span className="rounded-full bg-[#dfe8e2] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#3c5048]">
          {statusBadge[order.status]}
        </span>
      </div>

      <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          {/* Rasm buyurtma paytidagi nusxadan — katalogdan izlanmaydi */}
          <div className="flex gap-2">
            {order.items.slice(0, 3).map((line) => (
              <div
                key={line.variantId ?? `${line.productId}|${line.color}|${line.size}`}
                className="relative h-16 w-14 shrink-0 overflow-hidden rounded-sm bg-[#f4f1ea]"
              >
                {line.image && (
                  <Image src={line.image} alt={line.name} fill sizes="56px" className="object-cover" />
                )}
              </div>
            ))}
          </div>

          <div className="text-sm text-[#6b6b63]">
            <p>
              {order.count} {order.count === 1 ? "item" : "items"} · Total {money(order.totals.total)}
            </p>
            <p className="text-black">{deliveryText}</p>
          </div>
        </div>

        <Link
          href={`/account/orders/${order.id}`}
          className="w-fit rounded-sm border border-black/20 bg-white px-8 py-3 text-sm text-black transition hover:bg-black/5"
        >
          View order
        </Link>
      </div>
    </article>
  );
}

export default function OrdersPage() {
  const router = useRouter();
  const { orders, loading, error, reload } = useOrders();

  // Bitta buyurtma bo'lsa ro'yxatni ko'rsatishning ma'nosi yo'q
  const onlyId = orders?.length === 1 ? orders[0].id : null;
  useEffect(() => {
    if (onlyId) router.replace(`/account/orders/${onlyId}`);
  }, [onlyId, router]);

  if (loading) {
    return (
      <AccountShell title="Orders" subtitle="Loading your orders…">
        <div className="flex flex-col gap-6">
          {[0, 1].map((i) => (
            <div key={i} className="h-40 animate-pulse rounded-sm border border-black/10 bg-[#fdfcf9]" />
          ))}
        </div>
      </AccountShell>
    );
  }

  if (error) {
    return (
      <AccountShell title="Orders" subtitle="Track and review your purchases.">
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

  const list = orders ?? [];

  return (
    <AccountShell
      title="Orders"
      subtitle={
        list.length === 0
          ? "Your orders will appear here."
          : `${list.length} ${list.length === 1 ? "order" : "orders"} · track and review your purchases.`
      }
    >
      {list.length === 0 ? (
        <div className="flex flex-col gap-6 rounded-sm border border-black/10 bg-[#fdfcf9] p-8 sm:flex-row sm:items-center sm:justify-between sm:p-12">
          <div>
            <h2 className="text-2xl font-light text-black sm:text-3xl">No orders yet.</h2>
            <p className="mt-2 text-sm text-[#6b6b63]">When you place an order, you can follow it here.</p>
          </div>
          <Link
            href="/shop"
            className="w-fit rounded-sm bg-[#1c1c1a] px-6 py-3 text-sm text-white transition hover:bg-black/85"
          >
            Start shopping
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {list.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </AccountShell>
  );
}
