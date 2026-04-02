import UserSiteScaffold from "@/components/layout/UserSiteScaffold";
import ShopCatalog from "@/components/shop/ShopCatalog";
import { defaultShopProducts } from "@/lib/shop/default-products";
import {
  categoryBadgeLabels,
  isCategoryKey,
  isProductIconKey,
  type ShopProduct,
} from "@/lib/shop/types";
import { createClient } from "@/utils/supabase/server";

type ProductRow = {
  id: string | null;
  category: string | null;
  category_label: string | null;
  name: string | null;
  description: string | null;
  rating: number | string | null;
  reviews_count: number | string | null;
  price: number | string | null;
  icon_key: string | null;
};

function mapProductRowToCatalog(row: ProductRow): ShopProduct | null {
  if (!row.id || !row.category || !row.name || !row.icon_key) {
    return null;
  }

  if (!isCategoryKey(row.category) || !isProductIconKey(row.icon_key)) {
    return null;
  }

  const priceValue = typeof row.price === "number" ? row.price : Number(row.price);
  if (!Number.isFinite(priceValue)) {
    return null;
  }

  const ratingValue =
    typeof row.rating === "number" ? row.rating : Number(row.rating);
  const reviewsValue =
    typeof row.reviews_count === "number" ? row.reviews_count : Number(row.reviews_count);

  return {
    id: row.id,
    category: row.category,
    categoryLabel: row.category_label?.trim() || categoryBadgeLabels[row.category],
    name: row.name,
    description: row.description ?? "",
    rating: Number.isFinite(ratingValue) ? ratingValue : 0,
    reviews: Number.isFinite(reviewsValue) ? reviewsValue : 0,
    price: priceValue,
    icon: row.icon_key,
  };
}

export default async function ShopPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("id, category, category_label, name, description, rating, reviews_count, price, icon_key")
    .eq("is_active", true)
    .order("name", { ascending: true });

  if (error) {
    console.error("Failed to load products:", error.message);
  }

  const dbProducts = ((data as ProductRow[] | null) ?? [])
    .map(mapProductRowToCatalog)
    .filter((product): product is ShopProduct => product !== null);

  const products = dbProducts.length > 0 ? dbProducts : defaultShopProducts;

  return (
    <UserSiteScaffold>
      <ShopCatalog products={products} />
    </UserSiteScaffold>
  );
}
