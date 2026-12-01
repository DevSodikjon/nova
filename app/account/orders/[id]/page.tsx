"use client";

import { use } from "react";
import Link from "next/link";
import AccountShell from "@/components/Account/accountShell";
import OrderTracking from "@/components/Orders/OrderTracking";
import OrderItems from "@/components/Orders/OrderItems";
import { OrderInfoCards, OrderHelp } from "@/components/Orders/OrderInfoCards";
import { formatLongDateTime, statusBadge, useOrder, useOrders } from "@/lib/orders";

export default function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { order, loading, error, notFound } = useOrder(id);
  // "Orqaga" havolasi faqat bir nechta buyurtma bo'lsa kerak
  const { orders } = useOrders();

  if (loading) {
    return (
      <AccountShell title={`Order ${id}`} subtitle="Loading…">
        <div className="h-64 animate-pulse rounded-sm border border-black/10 bg-[#fdfcf9]" />
      </AccountShell>
    );
  }

  if (notFound || !order) {
    return (
      <AccountShell title="Order not found" subtitle={error ?? undefined}>
        <div className="rounded-sm border border-black/10 bg-[#fdfcf9] p-8 text-center">
          <p className="text-sm text-[#6b6b63]">
            {error ?? "We could not find this order on your account."}
          </p>
          <Link
            href="/account/orders"
            className="mt-4 inline-block rounded-sm bg-[#1c1c1a] px-6 py-3 text-sm text-white transition hover:bg-black/85"
          >
            Back to orders
          </Link>
        </div>
      </AccountShell>
    );
  }

  const hasMany = (orders?.length ?? 0) > 1;

  return (
    <AccountShell
      eyebrow={
        hasMany ? (
          <Link
            href="/account/orders"
            className="flex w-fit items-center gap-1 text-xs text-[#6b6b63] hover:text-black"
          >
            <span aria-hidden>←</span> Back to orders
          </Link>
        ) : undefined
      }
      title={`Order ${order.id}`}
      subtitle={`Placed ${formatLongDateTime(order.placedAt)}`}
      right={
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-[#dfe8e2] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#3c5048]">
            {statusBadge[order.status]}
          </span>
          {/* Kuzatuv havolasi jo'natilgandan keyin paydo bo'ladi */}
          {order.tracking?.url && (
            <a
              href={order.tracking.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-sm border border-black/15 bg-white px-6 py-3 text-sm text-black transition hover:bg-black/5"
            >
              Track package
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
              </svg>
            </a>
          )}
        </div>
      }
    >
      <div className="flex flex-col gap-6">
        <OrderTracking order={order} />
        <OrderItems order={order} />
        <OrderInfoCards order={order} />
        <OrderHelp />
      </div>
    </AccountShell>
  );
}
