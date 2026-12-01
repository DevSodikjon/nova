import Link from "next/link";
import type { ReactNode } from "react";
import { PinIcon } from "@/components/Account/icons";
import { TruckIcon } from "@/components/Checkout/icons";
import { money } from "@/lib/card";
import { estimatedText, formatDate, type Order } from "@/lib/orders";

const CardIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3 10h18" />
  </svg>
);

function InfoCard({
  icon,
  title,
  lines,
}: {
  icon: ReactNode;
  title: string;
  /** Bo'sh qiymatlar tashlab yuboriladi: ma'lumot yo'q bo'lsa satr ham yo'q */
  lines: (string | null | undefined | false)[];
}) {
  return (
    <div className="rounded-sm border border-black/10 bg-[#fdfcf9] p-5">
      <div className="flex items-center gap-3 text-[#3c5048]">
        {icon}
        <h3 className="text-sm font-semibold text-black">{title}</h3>
      </div>
      <div className="mt-4 flex flex-col gap-1 text-xs text-[#6b6b63]">
        {lines.filter(Boolean).map((line) => (
          <p key={String(line)}>{line}</p>
        ))}
      </div>
    </div>
  );
}

export function OrderInfoCards({ order }: { order: Order }) {
  const { address: a, payment, tracking, totals } = order;

  const street = a.apartment ? `${a.street}, ${a.apartment}` : a.street;

  /**
   * To'lov hali ulanmagan.
   *
   * Buyurtma `paidAt` siz yaratiladi, karta ma'lumoti esa ixtiyoriy va faqat
   * ko'rsatish uchun. Shuning uchun karta yo'q bo'lsa "to'lov kutilmoqda"
   * deyiladi — bo'sh "ending in" satri emas.
   */
  const paymentLines = payment
    ? [
        payment.brand ? `${payment.brand} ending in ${payment.last4}` : `Ending in ${payment.last4}`,
        payment.name,
        payment.paidAt
          ? `Paid ${formatDate(payment.paidAt, { month: "short", day: "numeric", year: "numeric" })}`
          : "Payment pending",
        `${money(totals.total)} USD`,
      ]
    : ["Payment pending", `${money(totals.total)} USD`];

  // Kuzatuv raqami jo'natilgandan keyin paydo bo'ladi
  const deliveryLines = [
    tracking?.carrier ?? order.delivery.label,
    totals.shipping === 0 ? "Complimentary delivery" : `${money(totals.shipping)} delivery`,
    tracking ? `Tracking: ${tracking.number.slice(0, 4)}...${tracking.number.slice(-4)}` : null,
    estimatedText(order, "short") && `Expected ${estimatedText(order, "short")}`,
  ];

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <InfoCard
        icon={<PinIcon size={20} />}
        title="Shipping address"
        lines={[a.name, street, `${a.city}, ${a.state} ${a.zip}`, a.country]}
      />
      <InfoCard icon={<CardIcon />} title="Payment method" lines={paymentLines} />
      <InfoCard icon={<TruckIcon size={20} />} title="Delivery information" lines={deliveryLines} />
    </div>
  );
}

export function OrderHelp() {
  return (
    <div className="flex flex-col gap-4 bg-[#dfe8e2] p-6 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-semibold text-[#2f3f38]">Need help with this order?</p>
        <p className="text-xs text-[#3c5048]">Client Care is available daily, 8am–8pm EST.</p>
      </div>
      <Link
        href="/contact"
        className="w-fit rounded-sm border border-black/15 bg-white px-6 py-3 text-sm text-black transition hover:bg-black/5"
      >
        Contact Client Care
      </Link>
    </div>
  );
}