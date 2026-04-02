import HomeLandingPage from "@/components/home/HomeLandingPage";
import UserSiteScaffold from "@/components/layout/UserSiteScaffold";

export default async function HomePage() {
  return (
    <UserSiteScaffold>
      <HomeLandingPage />
    </UserSiteScaffold>
  );
}
