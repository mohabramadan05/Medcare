"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/utils/supabase/server";

type AddToCartError = "AUTH_REQUIRED" | "PRODUCT_NOT_FOUND" | "ADD_FAILED";

export type AddToCartResult =
  | {
      ok: true;
    }
  | {
      ok: false;
      error: AddToCartError;
    };

export async function addToCartAction(productId: string): Promise<AddToCartResult> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return { ok: false, error: "AUTH_REQUIRED" };
    }

    const { data: product, error: productError } = await supabase
      .from("products")
      .select("id")
      .eq("id", productId)
      .eq("is_active", true)
      .maybeSingle();

    if (productError || !product) {
      return { ok: false, error: "PRODUCT_NOT_FOUND" };
    }

    const { data: existingItem, error: existingItemError } = await supabase
      .from("cart_items")
      .select("id, quantity")
      .eq("user_id", user.id)
      .eq("product_id", productId)
      .maybeSingle();

    if (existingItemError) {
      console.error("Failed to read cart item:", existingItemError.message);
      return { ok: false, error: "ADD_FAILED" };
    }

    if (existingItem) {
      const { error: updateError } = await supabase
        .from("cart_items")
        .update({ quantity: existingItem.quantity + 1 })
        .eq("id", existingItem.id)
        .eq("user_id", user.id);

      if (updateError) {
        console.error("Failed to update cart item:", updateError.message);
        return { ok: false, error: "ADD_FAILED" };
      }
    } else {
      const { error: insertError } = await supabase.from("cart_items").insert({
        user_id: user.id,
        product_id: productId,
        quantity: 1,
      });

      if (insertError) {
        console.error("Failed to insert cart item:", insertError.message);
        return { ok: false, error: "ADD_FAILED" };
      }
    }

    revalidatePath("/cart");
    revalidatePath("/shop");
    return { ok: true };
  } catch (error) {
    console.error("addToCartAction failed:", error);
    return { ok: false, error: "ADD_FAILED" };
  }
}
