import BabyGuidePage from "@/components/community/BabyGuidePage";
import { babyGuidePages } from "@/lib/community/baby-guides";

export default function FeedingYourBabyPage() {
  return <BabyGuidePage data={babyGuidePages["feeding-your-baby"]} />;
}