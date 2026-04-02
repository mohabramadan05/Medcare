import CommunityLandingPage from "@/components/community/CommunityLandingPage";
import UserSiteScaffold from "@/components/layout/UserSiteScaffold";

export default async function CommunityPage() {
  return (
    <UserSiteScaffold>
      <CommunityLandingPage />
    </UserSiteScaffold>
  );
}
