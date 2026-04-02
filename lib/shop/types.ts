export const categoryKeys = [
  "baby-monitors",
  "nursery-essentials",
  "safety-gear",
  "baby-food",
  "baby-needs",
  "baby-med",
  "elder-equipment",
] as const;

export type CategoryKey = (typeof categoryKeys)[number];

export const categoryFilterLabels: Record<CategoryKey, string> = {
  "baby-monitors": "Baby Monitors",
  "nursery-essentials": "Nursery Essentials",
  "safety-gear": "Safety Gear",
  "baby-food": "Baby Food",
  "baby-needs": "Baby Needs",
  "baby-med": "Baby Medicine",
  "elder-equipment": "Elder Equipment",
};

export const categoryBadgeLabels: Record<CategoryKey, string> = {
  "baby-monitors": "BABY MONITORS",
  "nursery-essentials": "NURSERY ESSENTIALS",
  "safety-gear": "SAFETY GEAR",
  "baby-food": "BABY FOOD",
  "baby-needs": "BABY NEEDS",
  "baby-med": "BABY MEDICINE",
  "elder-equipment": "ELDER EQUIPMENT",
};

export const productIconKeys = [
  "video",
  "thermometer",
  "lock",
  "scale",
  "bed",
  "bath",
  "apple",
  "baby",
  "first-aid",
  "heartbeat",
  "bottle",
  "walker",
] as const;

export type ProductIconKey = (typeof productIconKeys)[number];

export type ShopProduct = {
  id: string;
  category: CategoryKey;
  categoryLabel: string;
  name: string;
  description: string;
  rating: number;
  reviews: number;
  price: number;
  icon: ProductIconKey;
};

export function isCategoryKey(value: string): value is CategoryKey {
  return (categoryKeys as readonly string[]).includes(value);
}

export function isProductIconKey(value: string): value is ProductIconKey {
  return (productIconKeys as readonly string[]).includes(value);
}
