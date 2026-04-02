import BabyGuidePage from "@/components/community/BabyGuidePage";
import { babyGuidePages } from "@/lib/community/baby-guides";

export default function NewbornCarePage() {
  return <BabyGuidePage data={babyGuidePages["newborn-care"]} />;
}