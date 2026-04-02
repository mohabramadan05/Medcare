export type BabyGuideSlug = "newborn-care" | "feeding-your-baby" | "sleep-patterns";

export type BabyGuideIcon =
  | "baby"
  | "thermometer"
  | "heart"
  | "utensils"
  | "bottle"
  | "apple"
  | "bed"
  | "moon"
  | "child";

export type BabyGuideQuestion = {
  id: number;
  question: string;
  answer: string;
};

export type BabyGuideCategory = {
  key: string;
  title: string;
  icon: BabyGuideIcon;
  questions: readonly BabyGuideQuestion[];
};

export type BabyGuidePageData = {
  slug: BabyGuideSlug;
  title: string;
  subtitle: string;
  categories: readonly BabyGuideCategory[];
  previous?: {
    href: string;
    label: string;
  };
  next?: {
    href: string;
    label: string;
  };
};

export const babyGuideTabs = [
  { href: "/community/baby", label: "Community" },
  { href: "/community/baby/newborn-care", label: "Newborn Care", slug: "newborn-care" as const },
  { href: "/community/baby/feeding-your-baby", label: "Feeding Your Baby", slug: "feeding-your-baby" as const },
  { href: "/community/baby/sleep-patterns", label: "Sleep Patterns", slug: "sleep-patterns" as const },
  { href: "/community/baby/ai-assistant", label: "AI Assistant" },
] as const;

const newbornCareData: BabyGuidePageData = {
  slug: "newborn-care",
  title: "Newborn Care Basics",
  subtitle: "Learn about feeding, bathing, sleep patterns and essential care for your newborn",
  categories: [
    {
      key: "bathing-hygiene",
      title: "Bathing & Hygiene",
      icon: "baby",
      questions: [
        { id: 1, question: "How often should I bathe my newborn?", answer: "2-3 times a week is enough; daily baths can dry the skin." },
        { id: 2, question: "When can I give my baby their first bath?", answer: "After the umbilical cord stump falls off and heals." },
        { id: 3, question: "How do I clean the umbilical cord area?", answer: "Keep it dry and clean with plain water; do not pull it off." },
        { id: 4, question: "What should I do if my baby's umbilical cord bleeds slightly?", answer: "A few drops are normal; if it persists, call your doctor." },
        { id: 5, question: "How often should I change diapers?", answer: "Every 2-3 hours or whenever wet or soiled." },
        { id: 6, question: "What's the best way to prevent diaper rash?", answer: "Keep the area dry, clean, and use diaper cream if needed." },
        { id: 7, question: "Can I use baby powder?", answer: "Avoid it; powders can irritate a baby's lungs." },
        { id: 8, question: "How do I clean my baby's face?", answer: "Use a soft cloth with warm water, no soap." },
        { id: 9, question: "What should I do if my baby has dry skin?", answer: "Use fragrance-free baby moisturizer after bath." },
        { id: 10, question: "How do I take my baby's temperature safely?", answer: "Use a digital thermometer under the arm or rectally." },
      ],
    },
    {
      key: "health-safety",
      title: "Health & Safety",
      icon: "thermometer",
      questions: [
        { id: 11, question: "What is a normal temperature for a newborn?", answer: "About 36.5C to 37.5C (97.7F-99.5F)." },
        { id: 12, question: "How do I dress my baby for sleep?", answer: "One more light layer than you wear." },
        { id: 13, question: "Can I take my baby outside?", answer: "Yes, after a few days; keep them shaded and dressed appropriately." },
        { id: 14, question: "How can I keep my baby safe in the car?", answer: "Always use a rear-facing infant car seat." },
        { id: 15, question: "How should I clean my baby's ears?", answer: "Wipe the outer ear only; do not use cotton swabs inside." },
        { id: 16, question: "How do I care for my baby's nails?", answer: "Trim gently with baby scissors or a file." },
        { id: 17, question: "What should I do if my baby has hiccups?", answer: "Usually harmless; try feeding or holding upright." },
        { id: 18, question: "Why does my baby sneeze often?", answer: "It is normal and helps clear tiny nasal passages." },
        { id: 19, question: "When do babies start smiling?", answer: "Around 6-8 weeks." },
        { id: 20, question: "When should I call a doctor?", answer: "If baby has fever, trouble breathing, or is not feeding well." },
      ],
    },
    {
      key: "development-bonding",
      title: "Development & Bonding",
      icon: "heart",
      questions: [
        { id: 21, question: "How do I clean my baby's eyes?", answer: "Use a clean cotton ball dipped in warm water." },
        { id: 22, question: "How can I calm my crying baby?", answer: "Check diaper, hunger, temperature, or gently rock." },
        { id: 23, question: "What's colic?", answer: "Frequent, unexplained crying lasting hours; usually resolves by 3-4 months." },
        { id: 24, question: "What are signs my baby is sick?", answer: "Poor feeding, high fever, sleepiness, or pale color." },
        { id: 25, question: "When will my baby's soft spot close?", answer: "Usually between 12-18 months." },
        { id: 26, question: "Can I apply lotion on my baby's scalp?", answer: "Only if dry; use gentle baby oil." },
        { id: 27, question: "What is cradle cap?", answer: "Flaky skin on scalp; brush gently and wash with mild shampoo." },
        { id: 28, question: "How do I protect my baby from cold weather?", answer: "Use layered clothing and keep head and feet covered." },
        { id: 29, question: "What temperature is safe for a baby's room?", answer: "Around 20-22C (68-72F)." },
        { id: 30, question: "How do I carry my baby safely?", answer: "Always support head and neck." },
      ],
    },
  ],
  next: {
    href: "/community/baby/feeding-your-baby",
    label: "Next: Feeding Your Baby",
  },
};

const feedingData: BabyGuidePageData = {
  slug: "feeding-your-baby",
  title: "Feeding Your Baby",
  subtitle: "Everything about feeding your baby from breastfeeding to introducing solids",
  categories: [
    {
      key: "breastfeeding-basics",
      title: "Breastfeeding Basics",
      icon: "utensils",
      questions: [
        { id: 1, question: "How soon should I start breastfeeding?", answer: "Within the first hour after birth if possible." },
        { id: 2, question: "How often should I feed my baby?", answer: "Every 2-3 hours, about 8-12 times a day." },
        { id: 3, question: "What are feeding cues?", answer: "Rooting, sucking hands, or lip movements." },
        { id: 4, question: "How long should I breastfeed per session?", answer: "10-20 minutes on each breast." },
        { id: 5, question: "What's colostrum?", answer: "The first thick, nutrient-rich milk produced after birth." },
        { id: 6, question: "When does mature milk come in?", answer: "Around 3-5 days after birth." },
        { id: 7, question: "How do I know my baby is feeding well?", answer: "Regular swallowing, wet diapers, and steady weight gain." },
        { id: 8, question: "How many wet diapers per day is normal?", answer: "About 6-8 after the first week." },
        { id: 9, question: "Can I breastfeed if I'm sick?", answer: "Yes, most mild illnesses do not require stopping." },
        { id: 10, question: "How should I store pumped milk?", answer: "In sterilized containers; 4 hours room temp, 4 days fridge, 6 months freezer." },
      ],
    },
    {
      key: "formula-bottle",
      title: "Formula & Bottle Feeding",
      icon: "bottle",
      questions: [
        { id: 11, question: "Can I mix breast milk from different pumping sessions?", answer: "Yes, if cooled to the same temperature first." },
        { id: 12, question: "How can I increase milk supply?", answer: "Frequent nursing, hydration, rest, and balanced diet." },
        { id: 13, question: "Can I drink coffee or soda while breastfeeding?", answer: "Small amounts are fine; avoid excess caffeine." },
        { id: 14, question: "Can I take medication while breastfeeding?", answer: "Check with a doctor first; some pass into milk." },
        { id: 15, question: "What foods should I avoid?", answer: "Strongly spiced foods if baby reacts, alcohol, and smoking." },
        { id: 16, question: "When should I introduce formula?", answer: "Only if needed; discuss with your pediatrician." },
        { id: 17, question: "What is the right formula temperature?", answer: "Warm to about body temperature (37C / 98F)." },
        { id: 18, question: "How do I sterilize bottles?", answer: "Boil for 5 minutes or use a sterilizer." },
        { id: 19, question: "How can I burp my baby?", answer: "Hold upright and pat gently on the back." },
        { id: 20, question: "What if my baby spits up often?", answer: "Feed smaller amounts, keep upright after feeding." },
      ],
    },
    {
      key: "introducing-solids",
      title: "Introducing Solids",
      icon: "apple",
      questions: [
        { id: 21, question: "When can I introduce solid foods?", answer: "Around 6 months." },
        { id: 22, question: "What foods should I start with?", answer: "Iron-rich single foods: rice cereal, pureed vegetables or fruits." },
        { id: 23, question: "How often should I give solids?", answer: "Start once a day, increase gradually." },
        { id: 24, question: "Should I give water to my baby?", answer: "Not before 6 months." },
        { id: 25, question: "Can I give fruit juice?", answer: "Avoid before 12 months; even then, only small amounts." },
        { id: 26, question: "What are signs of food allergy?", answer: "Rash, vomiting, swelling, or difficulty breathing." },
        { id: 27, question: "Can I feed eggs or peanuts early?", answer: "Yes, after 6 months - helps reduce allergy risk." },
        { id: 28, question: "Should I warm baby food?", answer: "Yes, but check temperature before serving." },
        { id: 29, question: "Can I use a microwave to heat milk?", answer: "Avoid - it heats unevenly." },
        { id: 30, question: "What is cluster feeding?", answer: "Frequent short feeds, usually in the evening - normal." },
      ],
    },
  ],
  previous: {
    href: "/community/baby/newborn-care",
    label: "Previous: Newborn Care Basics",
  },
  next: {
    href: "/community/baby/sleep-patterns",
    label: "Next: Sleep Patterns & Routines",
  },
};

const sleepData: BabyGuidePageData = {
  slug: "sleep-patterns",
  title: "Sleep Patterns & Routines",
  subtitle: "Understand newborn sleep patterns and establish healthy sleep routines",
  categories: [
    {
      key: "sleep-basics",
      title: "Newborn Sleep Basics",
      icon: "bed",
      questions: [
        { id: 1, question: "How many hours do newborns sleep?", answer: "Around 16-18 hours per day." },
        { id: 2, question: "Is irregular sleep normal?", answer: "Yes, newborns have short, unpredictable cycles." },
        { id: 3, question: "Should I wake my baby for feeding?", answer: "Yes, every 2-3 hours at first." },
        { id: 4, question: "Where should my baby sleep?", answer: "In a crib or bassinet in your room for at least 6 months." },
        { id: 5, question: "Is co-sleeping safe?", answer: "Not recommended - risk of suffocation or SIDS." },
        { id: 6, question: "What is SIDS?", answer: "Sudden Infant Death Syndrome - unexpected death during sleep." },
        { id: 7, question: "How can I reduce SIDS risk?", answer: "Place baby on back, firm mattress, no pillows or toys." },
        { id: 8, question: "Can my baby sleep in a swing or car seat?", answer: "Not for long periods; move to flat surface after travel." },
        { id: 9, question: "How long should naps be?", answer: "30 minutes to 2 hours depending on age." },
        { id: 10, question: "When will my baby sleep through the night?", answer: "Usually between 6-9 months." },
      ],
    },
    {
      key: "sleep-routines-environment",
      title: "Sleep Routines & Environment",
      icon: "moon",
      questions: [
        { id: 11, question: "What is a safe bedtime routine?", answer: "Bath, feed, quiet story, and dim lights." },
        { id: 12, question: "How do I know if my baby is sleepy?", answer: "Rubbing eyes, yawning, fussing, or staring off." },
        { id: 13, question: "What's the best sleeping position?", answer: "Always on the back." },
        { id: 14, question: "What kind of mattress should I use?", answer: "Firm, flat, and fitted tightly in the crib." },
        { id: 15, question: "Should I use blankets?", answer: "No, use sleep sacks or wearable blankets." },
        { id: 16, question: "How do I make my baby's room sleep-friendly?", answer: "Dim lighting, quiet environment, comfortable temperature." },
        { id: 17, question: "What's the ideal room temperature?", answer: "20-22C (68-72F)." },
        { id: 18, question: "Can I use a night light?", answer: "Yes, soft light helps with nighttime checks." },
        { id: 19, question: "Is white noise safe?", answer: "Yes, gentle white noise can soothe sleep." },
        { id: 20, question: "Why does my baby startle while sleeping?", answer: "The Moro reflex - normal and fades by 4 months." },
      ],
    },
    {
      key: "sleep-training-challenges",
      title: "Sleep Training & Challenges",
      icon: "child",
      questions: [
        { id: 21, question: "Should I swaddle my baby?", answer: "Yes, until around 2 months or when rolling begins." },
        { id: 22, question: "How do I transition out of swaddling?", answer: "Try arms-free swaddles, then sleep sacks." },
        { id: 23, question: "Why does my baby wake up crying?", answer: "Could be hunger, temperature, or needing comfort." },
        { id: 24, question: "Can I rock my baby to sleep?", answer: "Yes, gentle rocking helps early on." },
        { id: 25, question: "What if my baby won't nap?", answer: "Keep naps consistent and avoid overstimulation." },
        { id: 26, question: "Should I let my baby cry it out?", answer: "Not in the first few months - they need comfort." },
        { id: 27, question: "What is sleep regression?", answer: "Temporary sleep disruption, often around 4 or 8 months." },
        { id: 28, question: "Can teething affect sleep?", answer: "Yes, mild discomfort may wake your baby." },
        { id: 29, question: "How do I teach self-soothing?", answer: "Put baby down drowsy but awake to fall asleep alone." },
        { id: 30, question: "Should I keep the same bedtime every night?", answer: "Yes, consistency helps build routine." },
      ],
    },
  ],
  previous: {
    href: "/community/baby/feeding-your-baby",
    label: "Previous: Feeding Your Baby",
  },
};

export const babyGuidePages: Record<BabyGuideSlug, BabyGuidePageData> = {
  "newborn-care": newbornCareData,
  "feeding-your-baby": feedingData,
  "sleep-patterns": sleepData,
};
