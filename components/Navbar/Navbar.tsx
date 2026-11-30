"use client";
import "@/components/Navbar/Navbar.module.scss";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { headerLinks } from "@/data/navigation";
import { usePathname } from "next/navigation";
import { useShop } from "@/context/shopContext";

import { useAuth } from "@/context/AuthContext";

const actions = [
  {
    name: "Wishlist",
    icon: (
      <svg
        width="17"
        height="17"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M20.84 8.61C20.84 5.61 18.62 3.5 15.85 3.5C14.2 3.5 12.72 4.3 12 5.55C11.28 4.3 9.8 3.5 8.15 3.5C5.38 3.5 3.16 5.61 3.16 8.61C3.16 12.38 6.72 15.42 12 20.5C17.28 15.42 20.84 12.38 20.84 8.61Z"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    name: "Cart",
    icon: (
      <svg
        width="17"
        height="17"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M3 4H5L7.2 15.2C7.4 16.2 8.28 17 9.32 17H17.5C18.45 17 19.27 16.36 19.5 15.44L21 9H6"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="9.5" cy="20" r="1" fill="currentColor" />
        <circle cx="17.5" cy="20" r="1" fill="currentColor" />
      </svg>
    ),
  },
  {
    name: "Account",
    icon: (
      <svg
        width="17"
        height="17"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="12" cy="7" r="3.5" stroke="currentColor" strokeWidth="3" />
        <path
          d="M4.5 21C4.5 16.86 7.86 14 12 14C16.14 14 19.5 16.86 19.5 21"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
];

export default function Navbar() {
  const pathname = usePathname();

  // Panel ochiqligini u ochilgan route bilan birga saqlaymiz: route o'zgarsa
  // menuOpen o'z-o'zidan false bo'ladi — effekt va kaskad render kerak emas.
  const [openAtPath, setOpenAtPath] = useState<string | null>(null);
  const menuOpen = openAtPath === pathname;
  const closeMenu = () => setOpenAtPath(null);
  const { user } = useAuth();
  const { cartCount } = useShop();
  const headerRef = useRef<HTMLElement>(null);

  // Header tashqarisiga bosilganda yopiladi. Gamburger va panel ichidagi
  // bosishlar header ichida — ularni o'z handlerlari boshqaradi.
  useEffect(() => {
    if (!menuOpen) return;

    const onPointerDown = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) closeMenu();
    };

    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [menuOpen]);

  const hrefs: Record<string, string> = {
    Wishlist: user ? "/account/wishlist" : "/login",
    Cart: "/cart",
    Account: user ? "/account" : "/login",
  };

  const accountLabel = user
    ? (user.displayName?.split(" ")[0] ?? "Account")
    : "Account";

  return (
    <header ref={headerRef} className="sticky top-0 z-50 bg-white">
      <main className="container">
        <div className="header_box flex items-center justify-between py-4 sm:py-[22px]">
          <div className="logo">
            <Link href={"/"}>
              <Image
                src="/Images/Logos/Nova_black.svg"
                alt="nova"
                width={64}
                height={0}
                className="sm:w-[76px]"
              />
            </Link>
          </div>

          {/* Desktop nav */}
          <nav className="hidden lg:flex gap-[30px]">
            {headerLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`
                    relative
                    text-[18px]
                    font-medium
                    after:absolute
                    after:left-0
                    after:-bottom-1
                    after:h-[2px]
                    after:bg-black
                    after:transition-all
                    after:duration-300
                    after:ease-out
                    ${isActive ? "after:w-full" : "after:w-0 hover:after:w-full"}
                  `}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Desktop actions */}
          <div className="actions hidden lg:flex gap-[22px]">
            {actions.map((action) => {
              const href = hrefs[action.name];
              const label =
                action.name === "Account"
                  ? accountLabel
                  : action.name === "Cart" && cartCount > 0
                    ? `Cart · ${cartCount}`
                    : action.name;
              const cls =
                "flex items-center gap-2 font-medium text-black transition-all duration-200 hover:text-gray-600 hover:scale-[1.03] cursor-pointer";

              return href ? (
                <Link key={action.name} href={href} className={cls}>
                  {action.icon}
                  <span className="max-w-[100px] truncate">{label}</span>
                </Link>
              ) : (
                <button key={action.name} className={cls}>
                  {action.icon}
                  {label}
                </button>
              );
            })}
          </div>

          {/* Mobile / tablet actions: icons only + hamburger */}
          <div className="flex items-center gap-4 lg:hidden">
            {actions.map((action) => (
              <Link
                key={action.name}
                href={hrefs[action.name]}
                aria-label={
                  action.name === "Account"
                    ? accountLabel
                    : action.name === "Cart" && cartCount > 0
                      ? `Cart · ${cartCount}`
                      : action.name
                }
                onClick={closeMenu}
                className="relative flex items-center justify-center text-black transition-transform duration-200 hover:scale-110 cursor-pointer"
              >
                {action.icon}
                {action.name === "Cart" && cartCount > 0 && (
                  <span className="absolute -right-2 -top-2 flex h-[15px] min-w-[15px] items-center justify-center rounded-full bg-black px-1 text-[10px] font-medium leading-none text-white">
                    {cartCount > 9 ? "9+" : cartCount}
                  </span>
                )}
              </Link>
            ))}
            <button
              aria-label="Menu"
              aria-expanded={menuOpen}
              onClick={() => setOpenAtPath((v) => (v === pathname ? null : pathname))}
              className="flex h-6 w-6 flex-col items-center justify-center gap-[5px] cursor-pointer"
            >
              <span
                className={`block h-[2px] w-6 bg-black transition-transform duration-300 ${menuOpen ? "translate-y-[7px] rotate-45" : ""}`}
              />
              <span
                className={`block h-[2px] w-6 bg-black transition-opacity duration-300 ${menuOpen ? "opacity-0" : ""}`}
              />
              <span
                className={`block h-[2px] w-6 bg-black transition-transform duration-300 ${menuOpen ? "-translate-y-[7px] -rotate-45" : ""}`}
              />
            </button>
          </div>
        </div>

        {/* Mobile menu panel */}
        <div
          className={`
            lg:hidden
            absolute
            left-0
            right-0
            top-full
            overflow-hidden
          bg-white
            shadow-md
            transition-[max-height,opacity]
            duration-300
            ease-out
            ${menuOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"}
          `}
        >
          <div className="container">
            <nav className="flex flex-col gap-1 pb-6">
              {headerLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={closeMenu}
                    className={`py-3 text-[18px] font-medium border-b border-black/10 ${isActive ? "text-black" : "text-black/70"}`}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </main>
    </header>
  );
}
