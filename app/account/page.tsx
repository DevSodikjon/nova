"use client";

import { useAuth } from "@/context/AuthContext";
import { accountStats } from "@/data/account";
import AccountShell from "@/components/Account/accountShell";
import StatCard from "@/components/Account/statCard";
import ProfileDetails from "@/components/Account/profileDetails";
import DefaultAddress from "@/components/Account/defaultAddress";
import RecentOrder from "@/components/Account/recentOrder";
import SavedForLater from "@/components/Account/savedForLater";
import BackendStatus from "@/components/Account/backendStatus";
import { BoxIcon, HeartIcon, PinIcon } from "@/components/Account/icons";

import { useShop } from "@/context/shopContext";
import { useMe } from "@/lib/me";
import { product } from "@/data/products";
import { getStockStatus } from "@/lib/stock";

const statIcons = {
  orders: <BoxIcon />,
  saved: <HeartIcon />,
  addresses: <PinIcon />,
};

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

export default function AccountPage() {
  const { user } = useAuth();
  const { me, loading: meLoading, error: meError, reload } = useMe();

  // Ism-familiya endi backend'dan keladi; Firebase displayName zaxira variant
  const fullName = me?.user.fullName || user?.displayName || "Guest";
  const firstName = fullName.split(" ")[0];
  const email = me?.user.email ?? user?.email ?? "";

  const memberSince = user?.metadata.creationTime
    ? new Date(user.metadata.creationTime).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })
    : "";

  const { wishlist } = useShop();
  const lowCount = wishlist.filter((id) => {
    const p = product.find((x) => x.id === id);
    return p && getStockStatus(p) === "Low stock";
  }).length;

  // Buyurtmalar va manzillar backend'dan. Wishlist hali localStorage'da —
  // u ko'chirilmaguncha brauzerdagi ro'yxat haqiqiy manba bo'lib qoladi.
  function statValue(key: (typeof accountStats)[number]["key"]): number {
    if (key === "saved") return wishlist.length;
    if (!me) return 0;
    return key === "orders" ? me.stats.orders : me.stats.addresses;
  }

  function statNote(stat: (typeof accountStats)[number]): string {
    if (stat.key === "saved") return `${lowCount} low in stock`;
    if (meLoading) return "loading…";
    if (!me) return "unavailable";
    if (stat.key === "orders") {
      return me.stats.orders === 0 ? "No orders yet" : `${me.stats.orders} total`;
    }
    return me.stats.addresses === 0 ? "None saved yet" : `${me.stats.addresses} on file`;
  }

  return (
    <AccountShell
      title={`${greeting()}, ${firstName}.`}
      subtitle="Your account at a glance."
      right={
        memberSince && (
          <p className="text-sm text-[#6b6b63]">Member since {memberSince}</p>
        )
      }
    >
      <div className="flex flex-col gap-6">
        <BackendStatus me={me} loading={meLoading} error={meError} onRetry={reload} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {accountStats.map((s) => (
            <StatCard
              key={s.key}
              icon={statIcons[s.key]}
              value={statValue(s.key)}
              label={s.label}
              note={statNote(s)}
            />
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <ProfileDetails fullName={fullName} email={email} />
          <DefaultAddress />
        </div>

        <RecentOrder />
        <SavedForLater />
      </div>
    </AccountShell>
  );
}
