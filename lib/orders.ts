"use client";

/**
 * Buyurtmalar API klienti.
 *
 * Oldin bu fayl `data/orders.ts` dagi bitta soxta buyurtmani qaytarardi.
 * Endi hammasi serverdan keladi: holat, summa, bosqichlar va qator nusxalari.
 * Pul bu yerda umuman hisoblanmaydi — `totals` server aytgan raqam.
 */

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { apiGet, apiSend, ApiError } from "@/lib/api";

export type StepKey = "placed" | "confirmed" | "prepared" | "in-transit" | "delivered";

export type OrderItem = {
  variantId: string | null;
  productId: string;
  /** Buyurtma paytidagi nusxa — mahsulot keyin o'chirilsa ham qoladi */
  name: string;
  color: string;
  size: string;
  image: string;
  qty: number;
  unitPrice: number;
  lineTotal: number;
};

export type OrderAddress = {
  name: string;
  street: string;
  apartment: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone: string;
};

export type OrderTotals = {
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
};

export type Order = {
  id: string;
  status: StepKey | "cancelled";
  placedAt: string;
  updatedAt: string;
  email: string;
  address: OrderAddress;
  delivery: {
    id: string;
    label: string;
    estimatedFrom: string | null;
    estimatedTo: string | null;
  };
  /** Jo'natilgandan keyin paydo bo'ladi */
  tracking: { carrier: string | null; number: string; url: string | null } | null;
  /** To'lov provayderi ulanmaguncha `null` */
  payment: { brand: string | null; last4: string; name: string | null; paidAt: string | null } | null;
  returnEligibleUntil: string | null;
  /** Bosqich → qachon bo'lgani. Bo'lmagan bosqich kalitda yo'q. */
  timeline: Partial<Record<StepKey, string>>;
  items: OrderItem[];
  count: number;
  totals: OrderTotals;
};

export type DeliveryOption = {
  id: string;
  label: string;
  price: number;
  minDays: number;
  maxDays: number;
};

export type PlaceOrderInput = {
  email: string;
  deliveryId: string;
  shipping: {
    firstName: string;
    lastName: string;
    street: string;
    apartment?: string;
    city: string;
    state: string;
    zip: string;
    country?: string;
    phone?: string;
  };
  saveAddress?: boolean;
  /**
   * Faqat ko'rsatish uchun. Karta raqami, muddati va CVC serverga YUBORILMAYDI —
   * backend `last4` ni aynan to'rt raqam deb tekshiradi va boshqasini rad etadi.
   */
  payment?: { brand?: string; last4?: string; name?: string };
};

// ---------- API ----------

export const getDeliveryOptions = () =>
  apiGet<{ options: DeliveryOption[]; freeShippingThreshold: number }>("/api/delivery-options");

export const placeOrder = (input: PlaceOrderInput) =>
  apiSend<{ order: Order }>("POST", "/api/orders", input);

export const fetchOrders = () => apiGet<{ orders: Order[] }>("/api/orders");

export const fetchOrder = (id: string) =>
  apiGet<{ order: Order }>(`/api/orders/${encodeURIComponent(id)}`);

// ---------- Ko'rsatish ----------

export const stepOrder: StepKey[] = ["placed", "confirmed", "prepared", "in-transit", "delivered"];

export const stepLabels: Record<StepKey, string> = {
  placed: "Order placed",
  confirmed: "Confirmed",
  prepared: "Prepared",
  "in-transit": "In transit",
  delivered: "Delivered",
};

export const statusBadge: Record<Order["status"], string> = {
  placed: "Placed",
  confirmed: "Confirmed",
  prepared: "Preparing",
  "in-transit": "In transit",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const statusHeadline: Record<Order["status"], string> = {
  placed: "We've received your order",
  confirmed: "Your order is confirmed",
  prepared: "Your order is ready to ship",
  "in-transit": "On its way to you",
  delivered: "Your order has arrived",
  cancelled: "This order was cancelled",
};

// "2026-10-05" ni UTC emas, mahalliy sana sifatida o'qiydi (kun siljimasin)
const parseLocal = (s: string) => new Date(s.length === 10 ? `${s}T00:00:00` : s);

export const formatDate = (iso: string, opts: Intl.DateTimeFormatOptions) =>
  parseLocal(iso).toLocaleDateString("en-US", opts);

export const formatTime = (iso: string) =>
  parseLocal(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

export const formatLongDateTime = (iso: string) =>
  `${formatDate(iso, { month: "long", day: "numeric", year: "numeric" })} · ${formatTime(iso)}`;

export const formatShortDateTime = (iso: string) =>
  `${formatDate(iso, { month: "short", day: "numeric" })} · ${formatTime(iso)}`;

/** "October 5–7" yoki "Oct 5–7". Sana yo'q bo'lsa `null`. */
export function formatRange(
  from: string | null,
  to: string | null,
  month: "long" | "short",
): string | null {
  if (!from || !to) return null;
  const a = parseLocal(from);
  const b = parseLocal(to);
  const fmt = (d: Date) => d.toLocaleDateString("en-US", { month, day: "numeric" });
  if (from === to) return fmt(a);
  return a.getMonth() === b.getMonth() ? `${fmt(a)}–${b.getDate()}` : `${fmt(a)} – ${fmt(b)}`;
}

/** Taxminiy yetkazish matni — buyurtma kartalarida ishlatiladi. */
export const estimatedText = (order: Order, month: "long" | "short") =>
  formatRange(order.delivery.estimatedFrom, order.delivery.estimatedTo, month);

const errorText = (err: unknown) =>
  err instanceof ApiError ? err.message : "Backend javob bermadi";

// ---------- Hook'lar ----------

/**
 * Buyurtmalar tarixi.
 *
 * `loading` holat sifatida saqlanmaydi, ma'lumotdan chiqariladi: shunda
 * effect ichida setState chaqirish kerak bo'lmaydi va chiqib ketilganda
 * ro'yxat o'z-o'zidan bo'shaydi.
 */
export function useOrders() {
  const { user, loading: authLoading } = useAuth();
  const enabled = !authLoading && Boolean(user);

  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const reload = useCallback(() => {
    setOrders(null);
    setError(null);
    setTick((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;
    fetchOrders()
      .then((data) => {
        if (!cancelled) setOrders(data.orders);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(errorText(err));
      });

    return () => {
      cancelled = true;
    };
  }, [enabled, tick]);

  return {
    orders: enabled ? orders : null,
    loading: authLoading || (enabled && orders === null && error === null),
    error,
    reload,
  };
}

/** Bitta buyurtma. Topilmasa `notFound: true` — 404 ni boshqa xatodan ajratadi. */
export function useOrder(id: string) {
  const { user, loading: authLoading } = useAuth();
  const enabled = !authLoading && Boolean(user);

  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;
    fetchOrder(id)
      .then((data) => {
        if (!cancelled) setOrder(data.order);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 404) setNotFound(true);
        else setError(errorText(err));
      });

    return () => {
      cancelled = true;
    };
  }, [enabled, id]);

  return {
    order: enabled ? order : null,
    loading: authLoading || (enabled && order === null && error === null && !notFound),
    error,
    notFound,
  };
}

/** Yetkazish usullari — ommaviy endpoint, token kerak emas. */
export function useDeliveryOptions() {
  const [options, setOptions] = useState<DeliveryOption[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getDeliveryOptions()
      .then((data) => {
        if (!cancelled) setOptions(data.options);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(errorText(err));
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { options, loading: options === null && error === null, error };
}
