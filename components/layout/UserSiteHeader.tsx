import Link from "next/link";

import LanguageSwitcher from "@/components/layout/LanguageSwitcher";
import { createClient } from "@/utils/supabase/server";

const navItems = [
  { href: "/", label: "Home", i18nKey: "nav_home" },
  { href: "/community", label: "Community", i18nKey: "nav_community" },
  { href: "/learn", label: "Parenting Tips", i18nKey: "nav_tips" },
  { href: "/shop", label: "Shop", i18nKey: "nav_shop" },
  { href: "/profile", label: "Profile", i18nKey: "nav_profile" },
  { href: "/chat", label: "Messages", i18nKey: "nav_chat" },
  { href: "/cart", label: "Cart", i18nKey: "nav_cart" },
] as const;

export default async function UserSiteHeader() {
  let isAuthed = false;

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    isAuthed = Boolean(user);
  } catch (error) {
    console.error("Header session check failed:", error);
  }

  return (
    <header className="sticky top-0 z-30 bg-gradient-to-r from-[#ffe5ec] to-[#e5e0ff] shadow-[0_2px_8px_rgba(0,0,0,0.05)]">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="text-2xl font-bold tracking-tight text-[#3a4e77]">
          NESTA
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-6 lg:gap-8">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-sm font-medium text-[#3a4e77] transition hover:text-[#ff9fa8]"
                >
                  <span data-i18n={item.i18nKey}>{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          {isAuthed ? (
            <Link
              href="/profile"
              className="inline-flex h-9 items-center justify-center rounded-full bg-[#7bb2c1] px-4 text-xs font-semibold text-black transition hover:-translate-y-0.5 hover:bg-[#ff9fa8] sm:text-sm"
            >
              <span data-i18n="my_profile">My Profile</span>
            </Link>
          ) : (
            <Link
              href="/auth"
              className="inline-flex h-9 items-center justify-center rounded-full bg-[#7bb2c1] px-4 text-xs font-semibold text-black transition hover:-translate-y-0.5 hover:bg-[#ff9fa8] sm:text-sm"
            >
              <span data-i18n="login_signup">Login / Sign Up</span>
            </Link>
          )}
        </div>
      </div>

      <nav aria-label="Mobile" className="border-t border-[#e5d7ea] md:hidden">
        <ul className="mx-auto flex w-full max-w-7xl items-center justify-between overflow-x-auto px-4 py-2 sm:px-6 lg:px-8">
          {navItems.map((item) => (
            <li key={`mobile-${item.href}`} className="shrink-0">
              <Link href={item.href} className="px-2 py-1 text-xs font-medium text-[#3a4e77]">
                <span data-i18n={item.i18nKey}>{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
