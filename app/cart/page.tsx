import Link from "next/link";
import type { SVGProps } from "react";

import { removeCartItemAction, updateCartItemQuantityAction } from "@/app/cart/actions";
import UserSiteScaffold from "@/components/layout/UserSiteScaffold";
import { requireUserSession } from "@/lib/auth/require-user-session";

type CartItemRow = {
  id: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    category_label: string;
    description: string;
    icon_key: string;
    price: number | string;
  } | null;
};

function toNumber(value: number | string | null | undefined) {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export default async function CartPage() {
  const { supabase, user } = await requireUserSession();

  const { data, error } = await supabase
    .from("cart_items")
    .select("id, quantity, product:products(id, name, category_label, description, icon_key, price)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to load user cart:", error.message);
  }

  const cartItems = ((data as CartItemRow[] | null) ?? []).filter(
    (item): item is CartItemRow & { product: NonNullable<CartItemRow["product"]> } =>
      item.product !== null,
  );

  const subtotal = cartItems.reduce((accumulator, item) => {
    return accumulator + toNumber(item.product.price) * item.quantity;
  }, 0);

  const shipping = cartItems.length > 0 ? 9.99 : 0;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;
  const itemCount = cartItems.reduce((accumulator, item) => accumulator + item.quantity, 0);

  return (
    <UserSiteScaffold>
      <main className="pb-16">
        <header className="border-y border-[#d4dde4] bg-[#e7ecef] px-5 py-9 text-center shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
          <h1 className="text-[2rem] font-bold tracking-tight text-[#24395d] sm:text-[2.35rem]" data-i18n="cart_title">
            Your Shopping Cart
          </h1>
          <p className="mx-auto mt-2 max-w-3xl text-[1.02rem] text-[#60708e] sm:text-[1.15rem]" data-i18n="cart_subtitle">
            Review your items and proceed to checkout
          </p>
        </header>

        <div className="mx-auto mt-8 w-full max-w-[1180px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-7 lg:grid-cols-[2fr_1fr]">
            <section className="overflow-hidden rounded-2xl bg-white/85 shadow-[0_8px_24px_rgba(30,51,86,0.12)]">
              {cartItems.length === 0 ? (
                <div className="px-6 py-12 text-center">
                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#eef4fa]">
                    <CartIcon className="h-9 w-9 text-[#6e809d]" />
                  </div>
                  <h2 className="mt-4 text-xl font-bold text-[#2c436d]" data-i18n="cart_empty_title">Your cart is empty</h2>
                  <p className="mt-2 text-[#5d7397]" data-i18n="cart_empty_desc">Add products from the shop to get started.</p>
                  <Link
                    href="/shop"
                    className="mt-5 inline-flex h-11 items-center justify-center rounded-full bg-[#7bb2c1] px-6 text-sm font-semibold text-black transition hover:bg-[#6ca2b4]"
                    data-i18n="cart_continue_shopping"
                  >
                    Continue Shopping
                  </Link>
                </div>
              ) : (
                <>
                  <div className="hidden grid-cols-[2fr_1fr_1fr_1fr] border-b border-[#dce5ef] bg-[#f1f5fa] px-5 py-4 text-sm font-semibold text-[#2b3e61] md:grid">
                    <p data-i18n="cart_col_product">Product</p>
                    <p data-i18n="cart_col_price">Price</p>
                    <p data-i18n="cart_col_quantity">Quantity</p>
                    <p data-i18n="cart_col_total">Total</p>
                  </div>

                  <div className="divide-y divide-[#e2e9f2]">
                    {cartItems.map((item) => {
                      const unitPrice = toNumber(item.product.price);
                      const rowTotal = unitPrice * item.quantity;
                      const shortDescription = item.product.description.split(".")[0] ?? item.product.description;

                      return (
                        <article
                          key={item.id}
                          className="grid grid-cols-1 gap-4 px-5 py-5 md:grid-cols-[2fr_1fr_1fr_1fr] md:items-center"
                        >
                          <div className="flex items-center gap-4">
                            <div className="flex h-18 w-18 shrink-0 items-center justify-center rounded-xl bg-[#edf3f9] text-[#70819d]">
                              <ProductIcon iconKey={item.product.icon_key} className="h-8 w-8" />
                            </div>
                            <div>
                              <h3 className="text-xl font-semibold leading-tight text-[#24395d]">{item.product.name}</h3>
                              <p className="mt-1 text-sm text-[#6a7f9f]">{shortDescription}</p>
                            </div>
                          </div>

                          <p className="text-2xl font-semibold text-[#24395d] md:text-lg">${unitPrice.toFixed(2)}</p>

                          <div className="flex items-center gap-2">
                            <form action={updateCartItemQuantityAction}>
                              <input type="hidden" name="itemId" value={item.id} />
                              <input type="hidden" name="quantity" value={Math.max(item.quantity - 1, 0)} />
                              <button
                                type="submit"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#edf2f8] text-sm font-bold text-[#31476f] transition hover:bg-[#dfe8f4]"
                                aria-label={`Decrease quantity for ${item.product.name}`}
                              >
                                -
                              </button>
                            </form>

                            <input
                              type="text"
                              readOnly
                              value={item.quantity}
                              className="h-8 w-12 rounded-md border border-[#d2dce8] bg-white text-center text-sm text-[#233a61]"
                              aria-label={`Quantity for ${item.product.name}`}
                            />

                            <form action={updateCartItemQuantityAction}>
                              <input type="hidden" name="itemId" value={item.id} />
                              <input type="hidden" name="quantity" value={item.quantity + 1} />
                              <button
                                type="submit"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#edf2f8] text-sm font-bold text-[#31476f] transition hover:bg-[#dfe8f4]"
                                aria-label={`Increase quantity for ${item.product.name}`}
                              >
                                +
                              </button>
                            </form>
                          </div>

                          <div className="flex items-center justify-between md:justify-start md:gap-4">
                            <p className="text-2xl font-semibold text-[#24395d] md:text-lg">${rowTotal.toFixed(2)}</p>
                            <form action={removeCartItemAction}>
                              <input type="hidden" name="itemId" value={item.id} />
                              <button
                                type="submit"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#f56565] transition hover:bg-[#feecef]"
                                aria-label={`Remove ${item.product.name}`}
                              >
                                <TrashIcon className="h-4 w-4" />
                              </button>
                            </form>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </>
              )}
            </section>

            <aside className="h-fit rounded-2xl bg-white/90 p-6 shadow-[0_8px_24px_rgba(30,51,86,0.12)] lg:sticky lg:top-6">
              <h2 className="text-[2rem] font-semibold tracking-tight text-[#2d3f60]" data-i18n="cart_order_summary">Order Summary</h2>
              <div className="mt-4 border-t border-[#d9e2ee] pt-4">
                <SummaryRow label="Subtotal" labelKey="cart_subtotal" value={`$${subtotal.toFixed(2)}`} />
                <SummaryRow label="Shipping" labelKey="cart_shipping" value={`$${shipping.toFixed(2)}`} />
                <SummaryRow label="Tax" labelKey="cart_tax" value={`$${tax.toFixed(2)}`} />
              </div>

              <div className="mt-4 border-t border-[#d9e2ee] pt-4">
                <SummaryRow label="Total" labelKey="cart_total" value={`$${total.toFixed(2)}`} strong />
              </div>

              <div className="mt-4 flex gap-2">
                <input
                  type="text"
                  placeholder="Promo code"
                  data-i18n-placeholder="cart_promo_placeholder"
                  className="h-10 flex-1 rounded-md border border-[#cfd9e5] px-3 text-sm text-[#24395d] placeholder:text-[#7f8fa8]"
                />
                <button
                  type="button"
                  className="inline-flex h-10 items-center justify-center rounded-md bg-[#3286af] px-4 text-sm font-semibold text-white transition hover:bg-[#2a7397]"
                  data-i18n="cart_apply"
                >
                  Apply
                </button>
              </div>

              <button
                type="button"
                className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-full bg-[#7bb2c1] text-[1.05rem] font-semibold text-black transition hover:bg-[#6ca2b4]"
                data-i18n="cart_checkout"
              >
                Proceed to Checkout
              </button>

              <Link
                href="/shop"
                className="mt-3 inline-flex h-12 w-full items-center justify-center rounded-full bg-[#7bb2c1] text-[1.05rem] font-semibold text-black transition hover:bg-[#6ca2b4]"
                data-i18n="cart_continue_shopping"
              >
                Continue Shopping
              </Link>

              {itemCount > 0 ? (
                <p className="mt-3 text-center text-sm text-[#617797]">
                  <span data-i18n="cart_items_in_cart">Items in cart:</span> {itemCount}
                </p>
              ) : null}
            </aside>
          </div>
        </div>
      </main>
    </UserSiteScaffold>
  );
}

function SummaryRow({
  label,
  labelKey,
  value,
  strong = false,
}: {
  label: string;
  labelKey?: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className="mb-3 flex items-center justify-between last:mb-0">
      <span className={strong ? "text-3xl font-semibold text-[#2d3f60] md:text-[1.85rem]" : "text-[1.15rem] text-[#3f4f68]"}>
        <span data-i18n={labelKey}>{label}</span>
      </span>
      <span className={strong ? "text-3xl font-bold text-[#2d3f60] md:text-[1.85rem]" : "text-[1.15rem] text-[#3f4f68]"}>
        {value}
      </span>
    </div>
  );
}

function ProductIcon({ iconKey, className }: { iconKey: string; className?: string }) {
  if (iconKey === "video") return <VideoIcon className={className} />;
  if (iconKey === "thermometer") return <ThermometerIcon className={className} />;
  if (iconKey === "lock") return <LockIcon className={className} />;
  if (iconKey === "bath") return <BathIcon className={className} />;
  if (iconKey === "walker") return <WalkerIcon className={className} />;
  return <CubeIcon className={className} />;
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

function BathIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M7 9V6a3 3 0 1 1 6 0h-2a1 1 0 1 0-2 0v3h11v2H4a2 2 0 0 0 0 4h.4A4.5 4.5 0 0 0 8.8 19h6.4a4.5 4.5 0 0 0 4.4-4H20a2 2 0 0 0 0-4V9H7Z" />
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

function CubeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 2 3 6.5v11L12 22l9-4.5v-11L12 2Zm0 2.3 6.5 3.2L12 10.7 5.5 7.5 12 4.3Zm-7 4.8 6 3v7.2l-6-3V9.1Zm14 7.2-6 3v-7.2l6-3v7.2Z" />
    </svg>
  );
}

function TrashIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M9 3h6l1 2h4v2H4V5h4l1-2Zm-2 6h2v9H7V9Zm4 0h2v9h-2V9Zm4 0h2v9h-2V9Z" />
    </svg>
  );
}

function CartIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M3 3h2l1.2 2.4L7.7 14h9.7l2.2-8H7.1l-.8-2H3V3Zm5 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm9 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z" />
    </svg>
  );
}
