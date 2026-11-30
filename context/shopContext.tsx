"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api";
import {
  addCartItem,
  clearCart as clearCartRequest,
  getCart,
  mergeCart,
  removeCartItem,
  setCartItemQty,
  type AddItemInput,
  type Cart,
  type CartLine,
} from "@/lib/cart";
import {
  addWishlistItem,
  getWishlist,
  mergeWishlist,
  removeWishlistItem,
  type Wishlist,
  type WishlistItem,
} from "@/lib/wishlist";

export type { AddItemInput, Cart, CartLine } from "@/lib/cart";
export type { WishlistItem } from "@/lib/wishlist";

/**
 * Savat qo'shilganda ko'rsatiladigan toast ma'lumoti.
 *
 * `line` serverdan keladi, ya'ni nom va rasm statik `data/products.ts` dan
 * emas, katalogdan olinadi. `adjusted` — zaxira tufayli so'ralgandan kam
 * qo'shilgani.
 */
export type LastAdded = { id: number; line: CartLine; adjusted: boolean };

/**
 * Savatga qo'shish natijasi.
 *
 * Xato xabarini QAYTARADI, nafaqat kontekstdagi `error` ga yozadi: mahsulot
 * sahifasi "nega qo'shilmadi" ni aynan tugma yonida ko'rsatishi kerak, global
 * bannerni kutib turmasligi kerak.
 */
export type AddResult = {
  ok: boolean;
  /** Xato xabari. Kirmagan foydalanuvchi /login ga ketganda bo'sh bo'ladi. */
  error?: string;
  /** Zaxira tufayli so'ralgandan kam qo'shildi */
  adjusted?: boolean;
  /** Qatordagi yakuniy miqdor */
  qty?: number;
};

type ShopContextType = {
  /** Birinchi yuklanish tugadi (kirmagan foydalanuvchi uchun ham true) */
  ready: boolean;
  /** Backend javob bermasa yoki xato qaytarsa */
  error: string | null;
  /** So'rov ketayotganda tugmalarni bloklash uchun */
  busy: boolean;
  reload: () => void;

  cart: Cart | null;
  cartCount: number;
  addToCart: (input: AddItemInput, notify?: boolean) => Promise<AddResult>;
  /** qty <= 0 bo'lsa qator o'chiriladi */
  setCartQty: (variantId: string, qty: number) => Promise<void>;
  removeFromCart: (variantId: string) => Promise<void>;
  clearCart: () => Promise<void>;

  wishlistIds: string[];
  wishlistItems: WishlistItem[];
  wishlistCount: number;
  isWished: (productId: string) => boolean;
  toggleWishlist: (productId: string) => Promise<void>;

  lastAdded: LastAdded | null;
};

const ShopContext = createContext<ShopContextType | null>(null);

/** Eski `localStorage` savat qatori — faqat ko'chirish uchun o'qiladi. */
type LegacyCartItem = { productId: string; color: string; size: string; qty: number };

function readLegacy<T>(key: string): T[] {
  try {
    const raw = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(raw) ? (raw as T[]) : [];
  } catch {
    return [];
  }
}

const errorMessage = (err: unknown) =>
  err instanceof ApiError
    ? err.message
    : "Backend javob bermadi — server ishlab turganini tekshiring";

export function ShopProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const uid = user?.uid;

  const [cart, setCart] = useState<Cart | null>(null);
  const [wishlist, setWishlist] = useState<Wishlist | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [inFlight, setInFlight] = useState(0);
  const [lastAdded, setLastAdded] = useState<LastAdded | null>(null);
  const [tick, setTick] = useState(0);
  /** Ekrandagi ma'lumot kimga tegishli — foydalanuvchi almashganini bilish uchun */
  const loadedUid = useRef<string | null>(null);

  const reload = useCallback(() => setTick((n) => n + 1), []);

  // ─────────────── Yuklash va bir martalik ko'chirish ───────────────

  useEffect(() => {
    if (authLoading) return;

    if (!uid) {
      // Kirmagan foydalanuvchida savat yo'q: qo'shishga urinish /login ga yuboradi
      setCart(null);
      setWishlist(null);
      setError(null);
      setLastAdded(null);
      loadedUid.current = null;
      setReady(true);
      return;
    }

    let cancelled = false;
    setReady(false);

    // Boshqa akkauntga kirilgan bo'lsa, eskisining savati ekranda qolmasligi
    // kerak: navbar'dagi son yuklanish tugaguncha o'zganing savatini
    // ko'rsatib turardi
    if (loadedUid.current !== uid) {
      setCart(null);
      setWishlist(null);
      setLastAdded(null);
    }

    (async () => {
      try {
        await migrateLocalStorage(uid);
        const [cartRes, wishlistRes] = await Promise.all([getCart(), getWishlist()]);
        if (cancelled) return;
        setCart(cartRes.cart);
        setWishlist(wishlistRes.wishlist);
        setError(null);
        loadedUid.current = uid;
      } catch (err) {
        if (cancelled) return;
        setCart(null);
        setWishlist(null);
        setError(errorMessage(err));
      } finally {
        if (!cancelled) setReady(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [uid, authLoading, tick]);

  return (
    <ShopContext.Provider
      value={useShopValue({
        cart,
        setCart,
        wishlist,
        setWishlist,
        ready,
        error,
        setError,
        inFlight,
        setInFlight,
        lastAdded,
        setLastAdded,
        reload,
        user: Boolean(user),
        authLoading,
        router,
      })}
    >
      {children}
    </ShopContext.Provider>
  );
}

/**
 * `localStorage`dagi eski savat va wishlist'ni serverga ko'chiradi.
 *
 * Ma'lumotning o'zi "ko'chirildi" belgisi: muvaffaqiyatli bo'lgach kalit
 * o'chiriladi. Shuning uchun ikkinchi marta kirganda hech narsa ko'chmaydi,
 * tarmoq uzilsa esa keyingi kirishda qayta urinadi.
 */
async function migrateLocalStorage(uid: string) {
  const cartKey = `nova:${uid}:cart`;
  const wishlistKey = `nova:${uid}:wishlist`;

  const legacyCart = readLegacy<LegacyCartItem>(cartKey)
    .filter((i) => i && typeof i.productId === "string" && typeof i.color === "string" && typeof i.size === "string")
    // Brauzerda yozilgan qiymat ishonchsiz: miqdorni server qabul qiladigan
    // oraliqqa solamiz, aks holda bitta buzuq qator 422 berib hammasini to'xtatadi
    .map((i) => ({
      productId: i.productId,
      color: i.color,
      size: i.size,
      qty: Math.min(Math.max(Math.trunc(Number(i.qty) || 1), 1), 99),
    }))
    .slice(0, 100);

  const legacyWishlist = readLegacy<string>(wishlistKey)
    .filter((id) => typeof id === "string" && id.length > 0)
    .slice(0, 200);

  for (const [key, run] of [
    [cartKey, () => mergeCart(legacyCart)] as const,
    [wishlistKey, () => mergeWishlist(legacyWishlist)] as const,
  ]) {
    const empty = key === cartKey ? legacyCart.length === 0 : legacyWishlist.length === 0;
    if (empty) {
      localStorage.removeItem(key);
      continue;
    }

    try {
      await run();
      localStorage.removeItem(key);
    } catch (err) {
      // 4xx = bu ma'lumot bilan hech qachon o'tmaydi (401 dan boshqa holatda).
      // Kalitni qoldirsak har kirishda yana yiqiladi, shuning uchun tashlaymiz.
      if (err instanceof ApiError && err.status >= 400 && err.status < 500 && err.status !== 401) {
        localStorage.removeItem(key);
        continue;
      }
      throw err;
    }
  }
}

/** Provider ichidagi amallar. Alohida funksiya — provider tanasi qisqa qolsin. */
function useShopValue(s: {
  cart: Cart | null;
  setCart: (c: Cart) => void;
  wishlist: Wishlist | null;
  setWishlist: React.Dispatch<React.SetStateAction<Wishlist | null>>;
  ready: boolean;
  error: string | null;
  setError: (e: string | null) => void;
  inFlight: number;
  setInFlight: React.Dispatch<React.SetStateAction<number>>;
  lastAdded: LastAdded | null;
  setLastAdded: (l: LastAdded | null) => void;
  reload: () => void;
  user: boolean;
  authLoading: boolean;
  router: ReturnType<typeof useRouter>;
}): ShopContextType {
  const { cart, setCart, wishlist, setWishlist, setError, setInFlight, setLastAdded } = s;

  /** Kirmagan bo'lsa /login ga yuboradi — eski xatti-harakat shunday edi. */
  const requireUser = useCallback(() => {
    if (s.authLoading) return false;
    if (!s.user) {
      s.router.push("/login");
      return false;
    }
    return true;
  }, [s.authLoading, s.user, s.router]);

  /** So'rovni o'raydi: busy bayrog'i, xato xabari, savat javobini saqlash. */
  const run = useCallback(
    async <T,>(action: () => Promise<T>): Promise<T | null> => {
      setInFlight((n) => n + 1);
      try {
        const result = await action();
        setError(null);
        return result;
      } catch (err) {
        setError(errorMessage(err));
        return null;
      } finally {
        setInFlight((n) => n - 1);
      }
    },
    [setError, setInFlight],
  );

  // Boshqa amallardan farqli: xatoni `run` ga bermaydi, chunki chaqiruvchiga
  // xabar matnini qaytarishi kerak
  const addToCart = useCallback(
    async (input: AddItemInput, notify = true): Promise<AddResult> => {
      if (!requireUser()) return { ok: false };

      setInFlight((n) => n + 1);
      try {
        const res = await addCartItem(input);
        setCart(res.cart);
        setError(null);

        const line = res.cart.items.find((l) => l.variantId === res.result.variantId);
        if (notify && line) {
          setLastAdded({ id: Date.now(), line, adjusted: res.result.adjusted });
        }

        return { ok: true, adjusted: res.result.adjusted, qty: res.result.qty };
      } catch (err) {
        const message = errorMessage(err);
        setError(message);
        return { ok: false, error: message };
      } finally {
        setInFlight((n) => n - 1);
      }
    },
    [requireUser, setCart, setError, setInFlight, setLastAdded],
  );

  const removeFromCart = useCallback(
    async (variantId: string) => {
      if (!requireUser()) return;
      const res = await run(() => removeCartItem(variantId));
      if (res) setCart(res.cart);
    },
    [requireUser, run, setCart],
  );

  const setCartQty = useCallback(
    async (variantId: string, qty: number) => {
      if (!requireUser()) return;
      // Eski `setCartQty(key, 0)` o'chirishni bildirardi; stepper shunga tayanadi
      if (qty <= 0) return removeFromCart(variantId);

      const res = await run(() => setCartItemQty(variantId, qty));
      if (res) setCart(res.cart);
    },
    [requireUser, run, setCart, removeFromCart],
  );

  const clearCart = useCallback(async () => {
    if (!requireUser()) return;
    const res = await run(() => clearCartRequest());
    if (res) setCart(res.cart);
  }, [requireUser, run, setCart]);

  const isWished = useCallback(
    (productId: string) => wishlist?.ids.includes(productId) ?? false,
    [wishlist],
  );

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (!requireUser()) return;

      const wished = wishlist?.ids.includes(productId) ?? false;

      // Yurakcha darhol o'zgaradi: tarmoqni kutib turish sezilib qoladi.
      // Karta esa server javobidan keyin paydo bo'ladi — mahsulot ma'lumoti
      // (narx, zaxira) bizda yo'q, uni to'qib chiqarish noto'g'ri bo'lardi.
      setWishlist((prev) =>
        prev
          ? {
              ...prev,
              ids: wished ? prev.ids.filter((id) => id !== productId) : [productId, ...prev.ids],
              items: wished ? prev.items.filter((p) => p.id !== productId) : prev.items,
              count: wished ? Math.max(0, prev.count - 1) : prev.count + 1,
            }
          : prev,
      );

      const res = await run(() =>
        wished ? removeWishlistItem(productId) : addWishlistItem(productId),
      );

      if (res) {
        setWishlist(res.wishlist);
        return;
      }

      // Xato bo'ldi: optimistik o'zgarishni taxmin bilan tuzatmaymiz,
      // serverdagi haqiqiy ro'yxatni qayta o'qiymiz
      try {
        const fresh = await getWishlist();
        setWishlist(fresh.wishlist);
      } catch {
        // Qayta o'qish ham yiqildi — xato xabari allaqachon ko'rsatilgan
      }
    },
    [requireUser, run, wishlist, setWishlist],
  );

  return {
    ready: s.ready,
    error: s.error,
    busy: s.inFlight > 0,
    reload: s.reload,

    cart,
    cartCount: cart?.count ?? 0,
    addToCart,
    setCartQty,
    removeFromCart,
    clearCart,

    wishlistIds: wishlist?.ids ?? [],
    wishlistItems: wishlist?.items ?? [],
    wishlistCount: wishlist?.count ?? 0,
    isWished,
    toggleWishlist,

    lastAdded: s.lastAdded,
  };
}

export function useShop(): ShopContextType {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop must be used inside ShopProvider");
  return ctx;
}
