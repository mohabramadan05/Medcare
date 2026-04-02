import { redirect } from "next/navigation";

import { createClient } from "@/utils/supabase/server";

type ProfileRow = {
  full_name: string | null;
  role: "doctor" | "user" | null;
};

export async function requireUserSession() {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/auth");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    console.error("Profile check failed:", profileError.message);
  }

  const typedProfile = (profile as ProfileRow | null) ?? null;
  if (typedProfile?.role && typedProfile.role !== "user") {
    redirect("/auth");
  }

  return {
    supabase,
    user,
    profile: typedProfile,
  };
}

