import { redirect } from "next/navigation";

import UserAuthPage from "@/components/auth/UserAuthPage";
import { createClient } from "@/utils/supabase/server";

type ProfileRow = {
  role: "doctor" | "user" | null;
};

export default async function AuthPage() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      const typedProfile = (profile as ProfileRow | null) ?? null;
      if (!typedProfile?.role || typedProfile.role === "user") {
        redirect("/profile");
      }

      await supabase.auth.signOut();
    }
  } catch (error) {
    console.error("Auth page session check failed:", error);
  }

  return <UserAuthPage />;
}
