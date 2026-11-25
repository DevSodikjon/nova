"use client";

import type { Me } from "@/lib/me";

type BackendStatusProps = {
  me: Me | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
};

/**
 * Backend ulanishini brauzerda ko'rsatadigan chiziq.
 * Faqat development'da chiqadi — production bundle'da bu blok umuman yo'q.
 */
export default function BackendStatus({ me, loading, error, onRetry }: BackendStatusProps) {
  if (process.env.NODE_ENV !== "development") return null;

  const base = "flex flex-wrap items-center gap-x-3 gap-y-1 rounded-sm border px-4 py-2 text-xs";

  if (loading) {
    return (
      <div className={`${base} border-black/10 bg-[#fdfcf9] text-[#6b6b63]`}>
        <span className="font-semibold">API</span>
        <span>connecting…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`${base} border-red-200 bg-red-50 text-red-800`}>
        <span className="font-semibold">API offline</span>
        <span className="font-mono">{error}</span>
        <button type="button" onClick={onRetry} className="underline underline-offset-2">
          retry
        </button>
      </div>
    );
  }

  if (!me) return null;

  return (
    <div className={`${base} border-[#3c5048]/20 bg-[#3c5048]/5 text-[#3c5048]`}>
      <span className="font-semibold">API connected</span>
      <span className="font-mono">{me.user.email}</span>
      <span className="text-[#6b6b63]">role {me.user.role}</span>
      <span className="text-[#6b6b63]">
        orders {me.stats.orders} · addresses {me.stats.addresses} · cart {me.stats.cartItems}
      </span>
      <span className="text-[#6b6b63]">
        {me.emailVerified ? "email verified" : "email unverified"}
      </span>
    </div>
  );
}
