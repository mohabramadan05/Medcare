import BabyGuidePage from "@/components/community/BabyGuidePage";
import { babyGuidePages } from "@/lib/community/baby-guides";

export default function SleepPatternsPage() {
  return <BabyGuidePage data={babyGuidePages["sleep-patterns"]} />;
}