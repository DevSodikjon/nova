"use client";

import Link from "next/link";
import ProductCard from "@/components/Cards/productCard";
import { useShop } from "@/context/shopContext";

export default function SavedForLater() {
  // Kartalar serverdan keladi: slug'ni statik ro'yxatdan izlash kerak emas
  const { wishlistItems } = useShop();
  const items = wishlistItems.slice(0, 3);

  if (items.length === 0) return null;

  return (
    <section>
      <div className="flex items-end justify-between">
        <h2 className="text-2xl font-medium text-black">Saved for later</h2>
        <Link href="/account/wishlist" className="text-sm text-black underline underline-offset-4">
          View wishlist →
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((p) => (
          <ProductCard key={p.id} {...p} />
        ))}
      </div>
    </section>
  );
}