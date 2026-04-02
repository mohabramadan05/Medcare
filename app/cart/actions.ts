"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/utils/supabase/server";

function readItemId(formData: FormData) {
  const value = formData.get("itemId");
  return typeof value === "string" ? value.trim() : "";
}

function readQuantity(formData: FormData) {
  const value = formData.get("quantity");
  const parsed = typeof value === "string" ? Number.parseInt(value, 10) : Number.NaN;

  if (!Number.isFinite(parsed) || parsed < 0) {
    return 0;
  }

  return parsed;
}

async function getAuthedUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  return { supabase, user };
}

export async function updateCartItemQuantityAction(formData: FormData) {
  const itemId = readItemId(formData);
  const quantity = readQuantity(formData);

  if (!itemId) {
    return;
  }

  const authed = await getAuthedUser();
  if (!authed) {
    return;
  }

  const { supabase, user } = authed;

  if (quantity <= 0) {
    const { error } = await supabase
      .from("cart_items")
      .delete()
      .eq("id", itemId)
      .eq("user_id", user.id);

    if (error) {
      console.error("Failed to delete cart item:", error.message);
    }
  } else {
    const { error } = await supabase
      .from("cart_items")
      .update({ quantity })
      .eq("id", itemId)
      .eq("user_id", user.id);

    if (error) {
      console.error("Failed to update cart item quantity:", error.message);
    }
  }

  revalidatePath("/cart");
}

export async function removeCartItemAction(formData: FormData) {
  const itemId = readItemId(formData);
  if (!itemId) {
    return;
  }

  const authed = await getAuthedUser();
  if (!authed) {
    return;
  }

  const { supabase, user } = authed;

  const { error } = await supabase
    .from("cart_items")
    .delete()
    .eq("id", itemId)
    .eq("user_id", user.id);

  if (error) {
    console.error("Failed to remove cart item:", error.message);
  }

  revalidatePath("/cart");
}
