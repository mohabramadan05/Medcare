import ElderCommunityLandingPage from "@/components/community/ElderCommunityLandingPage";
import UserSiteScaffold from "@/components/layout/UserSiteScaffold";

export default async function ElderCommunityPage() {
  return (
    <UserSiteScaffold>
      <ElderCommunityLandingPage />
    </UserSiteScaffold>
  );
}
