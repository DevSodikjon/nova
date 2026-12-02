"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { apiGet, apiSend, ApiError } from "@/lib/api";

export type Me = {
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    fullName: string;
    role: "CUSTOMER" | "ADMIN";
    createdAt: string;
  };
  emailVerified: boolean;
  stats: {
    orders: number;
    wishlist: number;
    addresses: number;
    cartItems: number;
  };
};

export type MeState = {
  me: Me | null;
  /** Birinchi yuklanish tugamagan */
  loading: boolean;
  /** Backend javob bermadi yoki xato qaytardi */
  error: string | null;
  reload: () => void;
};

/**
 * Backend'dagi profilni oladi.
 *
 * Firebase foydalanuvchini aniqlagandan keyin chaqiriladi — token bo'lmasa
 * so'rov yuborishning ma'nosi yo'q. Backend'da yozuv bo'lmasa, birinchi
 * so'rovning o'zida yaratiladi, shuning uchun "register" chaqiruvi kerak emas.
 */
export function useMe(): MeState {
  const { user, loading: authLoading } = useAuth();
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const reload = useCallback(() => setTick((n) => n + 1), []);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      setMe(null);
      setError(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    apiGet<Me>("/api/me")
      .then((data) => {
        if (!cancelled) setMe(data);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setMe(null);
        setError(
          err instanceof ApiError
            ? `${err.code}: ${err.message}`
            : "Backend javob bermadi — server ishlab turganini tekshiring",
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user, authLoading, tick]);

  return { me, loading: authLoading || loading, error, reload };
}

export type Address = {
  id: string;
  name: string;
  street: string;
  apartment: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone: string;
  isDefault: boolean;
};

export const getAddresses = () => apiGet<{ addresses: Address[] }>("/api/me/addresses");

export const createAddress = (data: Omit<Address, "id">) =>
  apiSend<{ address: Address }>("POST", "/api/me/addresses", data);

/**
 * Manzilni tahrirlaydi.
 *
 * Backend qisman tanani qabul qiladi, shuning uchun faqat o'zgargan
 * maydonlarni yuborish ham mumkin. `isDefault: true` yuborilsa, eski
 * asosiy manzildan belgi serverda o'zi olinadi.
 */
export const updateAddress = (id: string, data: Partial<Omit<Address, "id">>) =>
  apiSend<{ address: Address }>("PATCH", `/api/me/addresses/${id}`, data);

export const deleteAddress = (id: string) => apiSend<void>("DELETE", `/api/me/addresses/${id}`);

/** Manzillar ro'yxati. Backend tartiblab beradi: asosiysi birinchi. */
export function useAddresses() {
  const { user, loading: authLoading } = useAuth();
  const [addresses, setAddresses] = useState<Address[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const reload = useCallback(() => setTick((n) => n + 1), []);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      setAddresses(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    getAddresses()
      .then((data) => {
        if (!cancelled) setAddresses(data.addresses);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setAddresses(null);
        setError(err instanceof ApiError ? err.message : "Backend javob bermadi");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user, authLoading, tick]);

  return {
    addresses,
    defaultAddress: addresses?.find((a) => a.isDefault) ?? addresses?.[0] ?? null,
    loading: authLoading || loading,
    error,
    reload,
  };
}

export const updateProfile = (data: { firstName?: string; lastName?: string }) =>
  apiSend<{ user: Me["user"] }>("PATCH", "/api/me", data);
