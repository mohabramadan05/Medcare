"use client";

import { useEffect, useMemo, useState, useTransition, type SVGProps } from "react";

import { addToCartAction } from "@/app/shop/actions";
import { getPreferredLanguage, onPreferredLanguageChange } from "@/lib/i18n/client-language";
import {
  categoryKeys,
  type CategoryKey,
  type ProductIconKey,
  type ShopProduct,
} from "@/lib/shop/types";

type Lang = "en" | "ar";

const localizedCategoryLabels: Record<Lang, Record<CategoryKey, string>> = {
  en: {
    "baby-monitors": "Baby Monitors",
    "nursery-essentials": "Nursery Essentials",
    "safety-gear": "Safety Gear",
    "baby-food": "Baby Food",
    "baby-needs": "Baby Needs",
    "baby-med": "Baby Medicine",
    "elder-equipment": "Elder Equipment",
  },
  ar: {
    "baby-monitors": "مراقبة الطفل",
    "nursery-essentials": "مستلزمات الحضانة",
    "safety-gear": "معدات السلامة",
    "baby-food": "اغذية الطفل",
    "baby-needs": "احتياجات الطفل",
    "baby-med": "ادوية الطفل",
    "elder-equipment": "معدات كبار السن",
  },
};

const uiText = {
  en: {
    title: "Nesta Shop",
    subtitle: "Find the perfect products for your loved ones",
    filters: "Filters",
    category: "Category",
    allCategories: "All Categories",
    priceRange: "Price Range",
    minPricePlaceholder: "$ Min",
    maxPricePlaceholder: "$ Max",
    searchProducts: "Search Products",
    searchPlaceholder: "Search products...",
    applyFilters: "Apply Filters",
    resetFilters: "Reset Filters",
    allProducts: "All Products",
    showingProducts: (count: number) => `Showing ${count} products`,
    noProducts: "No products match your current filters.",
    reviews: "reviews",
    added: "Added!",
    adding: "Adding...",
    addToCart: "Add to Cart",
    authRequired: "Please sign in first to add items to your cart.",
    productUnavailable: "This product is not available right now.",
    addFailed: "Could not add this item. Please try again.",
  },
  ar: {
    title: "متجر NESTA",
    subtitle: "اعثر على المنتجات المناسبة لمن تحب",
    filters: "الفلاتر",
    category: "الفئة",
    allCategories: "كل الفئات",
    priceRange: "نطاق السعر",
    minPricePlaceholder: "الحد الادنى",
    maxPricePlaceholder: "الحد الاقصى",
    searchProducts: "البحث في المنتجات",
    searchPlaceholder: "ابحث عن منتج...",
    applyFilters: "تطبيق الفلاتر",
    resetFilters: "اعادة التعيين",
    allProducts: "كل المنتجات",
    showingProducts: (count: number) => `عرض ${count} منتج`,
    noProducts: "لا توجد منتجات مطابقة للفلاتر الحالية.",
    reviews: "مراجعة",
    added: "تمت الاضافة",
    adding: "جاري الاضافة...",
    addToCart: "اضف الى السلة",
    authRequired: "يرجى تسجيل الدخول اولا لاضافة المنتجات الى السلة.",
    productUnavailable: "هذا المنتج غير متاح حاليا.",
    addFailed: "تعذر اضافة هذا المنتج. حاول مرة اخرى.",
  },
} as const;

const initialFilters = {
  category: "",
  minPrice: "",
  maxPrice: "",
  search: "",
};

export default function ShopCatalog({
  products,
}: {
  products: ShopProduct[];
}) {
  const [lang, setLang] = useState<Lang>(() => getPreferredLanguage());
  const [draftFilters, setDraftFilters] = useState(initialFilters);
  const [appliedFilters, setAppliedFilters] = useState(initialFilters);
  const [lastAddedProductId, setLastAddedProductId] = useState<string | null>(null);
  const [pendingProductId, setPendingProductId] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    return onPreferredLanguageChange((nextLang) => {
      setLang(nextLang);
    });
  }, []);

  const t = uiText[lang];

  const categoryOptions: { value: CategoryKey; label: string }[] = useMemo(
    () =>
      categoryKeys.map((key) => ({
        value: key,
        label: localizedCategoryLabels[lang][key],
      })),
    [lang],
  );

  const filteredProducts = useMemo(() => {
    const min = appliedFilters.minPrice.trim() === "" ? Number.NEGATIVE_INFINITY : Number(appliedFilters.minPrice);
    const max = appliedFilters.maxPrice.trim() === "" ? Number.POSITIVE_INFINITY : Number(appliedFilters.maxPrice);
    const normalizedSearch = appliedFilters.search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesCategory =
        appliedFilters.category === "" || product.category === appliedFilters.category;
      const matchesPrice = product.price >= min && product.price <= max;
      const matchesSearch =
        normalizedSearch === "" || product.name.toLowerCase().includes(normalizedSearch);

      return matchesCategory && matchesPrice && matchesSearch;
    });
  }, [appliedFilters, products]);

  function applyFilters() {
    setAppliedFilters(draftFilters);
  }

  function resetFilters() {
    setDraftFilters(initialFilters);
    setAppliedFilters(initialFilters);
  }

  function addToCart(product: ShopProduct) {
    setPendingProductId(product.id);
    setActionMessage(null);

    startTransition(async () => {
      const result = await addToCartAction(product.id);

      if (!result.ok) {
        if (result.error === "AUTH_REQUIRED") {
          setActionMessage(t.authRequired);
        } else if (result.error === "PRODUCT_NOT_FOUND") {
          setActionMessage(t.productUnavailable);
        } else {
          setActionMessage(t.addFailed);
        }
        setPendingProductId(null);
        return;
      }

      setLastAddedProductId(product.id);
      setPendingProductId(null);
      window.setTimeout(() => setLastAddedProductId((current) => (current === product.id ? null : current)), 1300);
    });
  }

  return (
    <main dir={lang === "ar" ? "rtl" : "ltr"} className="pb-12">
      <header className="border-y border-[#d4dde4] bg-[#e7ecef] px-5 py-7 text-center shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
        <h1 className="text-[1.75rem] font-bold tracking-tight text-[#2d3748] sm:text-[2.35rem]">{t.title}</h1>
        <p className="mx-auto mt-2 max-w-3xl text-[0.95rem] leading-6 text-[#64748d] sm:text-[1.08rem] sm:leading-7">{t.subtitle}</p>
      </header>

      <div className="mx-auto w-full max-w-[1200px] px-5 pt-8">
        <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
          <aside className="h-fit rounded-2xl bg-white/80 p-5 shadow-[0_8px_24px_rgba(0,0,0,0.1)] lg:sticky lg:top-6">
            <h2 className="flex items-center gap-2.5 text-[2rem] font-semibold text-[#2d3748]">
              <FilterIcon className="h-5 w-5 text-[#2f3b51]" />
              {t.filters}
            </h2>

            <div className="mt-6 space-y-5">
              <div>
                <label htmlFor="category-filter" className="block text-[1rem] font-semibold text-[#2d3748]">
                  {t.category}
                </label>
                <select
                  id="category-filter"
                  value={draftFilters.category}
                  onChange={(event) =>
                    setDraftFilters((prev) => ({ ...prev, category: event.target.value }))
                  }
                  className="mt-2 w-full rounded-lg border border-[#d6dee8] bg-white px-4 py-2.5 text-[0.95rem] text-[#1f2f46]"
                >
                  <option value="">{t.allCategories}</option>
                  {categoryOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[1rem] font-semibold text-[#2d3748]">{t.priceRange}</label>
                <div className="mt-2 grid grid-cols-2 gap-2.5">
                  <input
                    type="number"
                    inputMode="decimal"
                    placeholder={t.minPricePlaceholder}
                    value={draftFilters.minPrice}
                    onChange={(event) =>
                      setDraftFilters((prev) => ({ ...prev, minPrice: event.target.value }))
                    }
                    className="w-full rounded-lg border border-[#d6dee8] bg-white px-4 py-2.5 text-[0.95rem] text-[#1f2f46] placeholder:text-[#7a8495]"
                  />
                  <input
                    type="number"
                    inputMode="decimal"
                    placeholder={t.maxPricePlaceholder}
                    value={draftFilters.maxPrice}
                    onChange={(event) =>
                      setDraftFilters((prev) => ({ ...prev, maxPrice: event.target.value }))
                    }
                    className="w-full rounded-lg border border-[#d6dee8] bg-white px-4 py-2.5 text-[0.95rem] text-[#1f2f46] placeholder:text-[#7a8495]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="search-products" className="block text-[1rem] font-semibold text-[#2d3748]">
                  {t.searchProducts}
                </label>
                <div className="relative mt-2">
                  <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[#74839a]" />
                  <input
                    id="search-products"
                    type="text"
                    placeholder={t.searchPlaceholder}
                    value={draftFilters.search}
                    onChange={(event) =>
                      setDraftFilters((prev) => ({ ...prev, search: event.target.value }))
                    }
                    className="w-full rounded-lg border border-[#d6dee8] bg-white py-2.5 pl-10 pr-4 text-[0.95rem] text-[#1f2f46] placeholder:text-[#7a8495]"
                  />
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={applyFilters}
                  className="inline-flex h-11 w-full items-center justify-center rounded-full bg-[#78adbe] text-[0.95rem] font-semibold text-black transition hover:-translate-y-0.5 hover:bg-[#6ca2b4]"
                >
                  {t.applyFilters}
                </button>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex h-11 w-full items-center justify-center rounded-full bg-[#3286af] text-[0.95rem] font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[#2a7397]"
                >
                  {t.resetFilters}
                </button>
              </div>
            </div>
          </aside>

          <section>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2.5">
              <h2 className="text-[1.85rem] font-bold tracking-tight text-[#24395d]">{t.allProducts}</h2>
              <p className="text-[0.95rem] text-[#2d3748]">{t.showingProducts(filteredProducts.length)}</p>
            </div>

            {actionMessage ? (
              <p className="mb-4 rounded-lg border border-[#f7d3da] bg-[#fff3f5] px-4 py-2.5 text-sm font-medium text-[#9b4154]">
                {actionMessage}
              </p>
            ) : null}

            {filteredProducts.length === 0 ? (
              <div className="rounded-2xl border border-[#d6dee8] bg-white/85 px-6 py-8 text-center text-[#5e7395]">
                {t.noProducts}
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                {filteredProducts.map((product) => (
                  <article
                    key={product.id}
                    className="overflow-hidden rounded-2xl bg-white/90 shadow-[0_8px_22px_rgba(30,51,86,0.12)]"
                  >
                    <div className="flex h-44 items-center justify-center bg-[#e5ebf1]">
                      <ProductIcon icon={product.icon} className="h-14 w-14 text-[#73839b]" />
                    </div>

                    <div className="px-6 pb-6 pt-5">
                      <p className="text-[0.92rem] font-semibold uppercase tracking-[0.02em] text-[#3286af]">
                        {localizedCategoryLabels[lang][product.category] ?? product.categoryLabel}
                      </p>
                      <h3 className="mt-1 text-[1.7rem] font-semibold leading-tight text-[#24395d]">{product.name}</h3>
                      <p className="mt-2 text-[1.03rem] leading-7 text-[#637593]">{product.description}</p>

                      <div className="mt-3 flex items-center gap-2 text-[0.98rem] text-[#263752]">
                        <StarIcon className="h-5 w-5 text-[#24395d]" />
                        <span>{product.rating.toFixed(1)}</span>
                        <span>
                          ({product.reviews} {t.reviews})
                        </span>
                      </div>

                      <p className="mt-3 text-[1.95rem] font-bold tracking-tight text-[#3286af]">
                        ${product.price.toFixed(2)}
                      </p>

                      <button
                        type="button"
                        onClick={() => addToCart(product)}
                        disabled={isPending && pendingProductId === product.id}
                        className={`mt-4 inline-flex h-11 w-full items-center justify-center rounded-full text-[0.95rem] font-semibold transition disabled:cursor-not-allowed disabled:opacity-70 ${
                          lastAddedProductId === product.id
                            ? "bg-[#48bb78] text-white"
                            : "bg-[#78adbe] text-black hover:-translate-y-0.5 hover:bg-[#6ca2b4]"
                        }`}
                      >
                        {lastAddedProductId === product.id
                          ? t.added
                          : isPending && pendingProductId === product.id
                            ? t.adding
                            : t.addToCart}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

function ProductIcon({ icon, className }: { icon: ProductIconKey; className?: string }) {
  if (icon === "video") return <VideoIcon className={className} />;
  if (icon === "thermometer") return <ThermometerIcon className={className} />;
  if (icon === "lock") return <LockIcon className={className} />;
  if (icon === "scale") return <ScaleIcon className={className} />;
  if (icon === "bed") return <BedIcon className={className} />;
  if (icon === "bath") return <BathIcon className={className} />;
  if (icon === "apple") return <AppleIcon className={className} />;
  if (icon === "baby") return <BabyIcon className={className} />;
  if (icon === "first-aid") return <FirstAidIcon className={className} />;
  if (icon === "heartbeat") return <HeartbeatIcon className={className} />;
  if (icon === "bottle") return <BottleIcon className={className} />;
  return <WalkerIcon className={className} />;
}

function FilterIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M3 5a1 1 0 0 1 1-1h16a1 1 0 0 1 .8 1.6L14 14.5V20a1 1 0 0 1-1.45.9l-3-1.5A1 1 0 0 1 9 18.5v-4L3.2 5.6A1 1 0 0 1 3 5Z" />
    </svg>
  );
}

function SearchIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true" {...props}>
      <circle cx="11" cy="11" r="7" />
      <path strokeLinecap="round" d="m20 20-3.5-3.5" />
    </svg>
  );
}

function StarIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="m12 3.6 2.5 5.1 5.7.8-4.1 4 1 5.6L12 16.5 6.9 19l1-5.6-4.1-4 5.7-.8L12 3.6Z" />
    </svg>
  );
}

function VideoIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <rect x="3" y="6" width="13" height="12" rx="2.5" />
      <path d="m20.8 7.8-3.8 2.6v3.2l3.8 2.6c.5.3 1.2 0 1.2-.7V8.5c0-.7-.7-1-1.2-.7Z" />
    </svg>
  );
}

function ThermometerIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M14 14.8V6a3 3 0 1 0-6 0v8.8a5 5 0 1 0 6 0ZM11 5a1 1 0 1 1 2 0v10.5l.3.2a3 3 0 1 1-4.6 2.5 3 3 0 0 1 1.3-2.5l.3-.2V5Z" />
      <circle cx="18.5" cy="7.5" r="2.5" />
    </svg>
  );
}

function LockIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M7 10V8a5 5 0 1 1 10 0v2h1a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h1Zm2 0h6V8a3 3 0 1 0-6 0v2Z" />
    </svg>
  );
}

function ScaleIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 3a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Zm-5 8.5C7 9.6 8.6 8 10.5 8h3c1.9 0 3.5 1.6 3.5 3.5V20H7v-8.5ZM9.3 12a2.7 2.7 0 0 0 5.4 0h-1.6a1.1 1.1 0 0 1-2.2 0H9.3Z" />
    </svg>
  );
}

function BedIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M3 5h2v7h14a3 3 0 0 1 3 3v4h-2v-1H5v1H3V5Zm4 6h4a2 2 0 1 0 0-4H7v4Z" />
    </svg>
  );
}

function BathIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M7 9V6a3 3 0 1 1 6 0h-2a1 1 0 1 0-2 0v3h11v2H4a2 2 0 0 0 0 4h.4A4.5 4.5 0 0 0 8.8 19h6.4a4.5 4.5 0 0 0 4.4-4H20a2 2 0 0 0 0-4V9H7Z" />
    </svg>
  );
}

function AppleIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M15.7 3.1c-1 .1-2.2.8-2.8 1.7-.5.7-.9 1.7-.7 2.6 1 .1 2.1-.5 2.7-1.3.6-.8 1-1.8.8-3ZM18.8 12.4c0-2-1.6-3-2.5-3.5-.7-.4-1.6-.6-2.4-.6-1.1 0-2 .3-2.7.3-.8 0-1.6-.3-2.7-.3-1 0-2 .3-2.8 1-.8.7-1.5 2-1.5 3.6 0 1.5.6 3.1 1.3 4.4.8 1.4 1.9 3 3.3 3 .8 0 1.2-.2 2-.2.8 0 1.3.2 2 .2 1.4 0 2.4-1.4 3.2-2.8.5-.9.8-1.8 1-2.5-1.3-.5-2.2-1.9-2.2-3.6Z" />
    </svg>
  );
}

function BabyIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 2a2.7 2.7 0 1 1 0 5.4A2.7 2.7 0 0 1 12 2Zm-4 8.6 2.8 2.2-1.3 3a1.2 1.2 0 1 0 2.2.9l.9-2.1.9 2.1a1.2 1.2 0 1 0 2.2-.9l-1.3-3 2.8-2.2a1.2 1.2 0 1 0-1.5-1.9l-2.4 1.9h-2.8l-2.4-1.9a1.2 1.2 0 1 0-1.5 1.9Z" />
      <path d="M4 20.2a1.2 1.2 0 0 0 1.7 0l2.2-2.2-1.8-1.8-2.2 2.3a1.2 1.2 0 0 0 0 1.7Zm16.1 0a1.2 1.2 0 0 1-1.7 0L16.2 18l1.8-1.8 2.2 2.3c.5.5.5 1.2-.1 1.7Z" />
    </svg>
  );
}

function FirstAidIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M9 3h6a2 2 0 0 1 2 2v2h2a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3h2V5a2 2 0 0 1 2-2Zm0 4h6V5H9v2Zm2 4v2H9v2h2v2h2v-2h2v-2h-2v-2h-2Z" />
    </svg>
  );
}

function HeartbeatIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 21s-7-4.4-9.3-8.2C.9 9.8 2.4 6 6.1 6c2.2 0 3.2 1.2 3.9 2.3.7-1.1 1.7-2.3 3.9-2.3 3.7 0 5.2 3.8 3.4 6.8C19 16.6 12 21 12 21Zm-3-8h2l1-2.2 1.3 3 1-1.8H16" />
    </svg>
  );
}

function BottleIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M9 2h6v2h-1v3.2l3.2 4.6c1.6 2.3 0 5.2-2.8 5.2H9.6c-2.8 0-4.4-2.9-2.8-5.2L10 7.2V4H9V2Zm3 2v3h-1v1h2V7h-1V4Zm-1.6 6.5-2 2.9c-.7 1 0 2.3 1.2 2.3h4.8c1.2 0 1.9-1.3 1.2-2.3l-2-2.9h-3.2Z" />
    </svg>
  );
}

function WalkerIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M7 3h2v8h6V3h2v18h-2v-8H9v8H7V3Zm-2 9a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm14 0a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z" />
    </svg>
  );
}
