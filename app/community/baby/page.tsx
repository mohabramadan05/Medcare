import BabyCommunityLandingPage from "@/components/community/BabyCommunityLandingPage";
import UserSiteScaffold from "@/components/layout/UserSiteScaffold";

export default async function BabyCommunityPage() {
  return (
    <UserSiteScaffold>
      <BabyCommunityLandingPage />
    </UserSiteScaffold>
  );
}
