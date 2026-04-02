import type { ReactNode } from "react";

import UserSiteFooter from "@/components/layout/UserSiteFooter";
import UserSiteHeader from "@/components/layout/UserSiteHeader";

export default async function UserSiteScaffold({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-white to-[#b1eeff] text-[#2b426a]">
      <UserSiteHeader />
      <div className="flex-1">{children}</div>
      <UserSiteFooter />
    </div>
  );
}
