export const babyCommunityTopics = [
  {
    slug: "doctors",
    iconLabel: "DR",
    title: "Doctors",
    subtitle: "Ask pediatricians and child-care experts",
    cardDescription: "Get trusted guidance for symptoms, growth milestones, and checkups.",
    questionCount: 10,
    detailIntro:
      "Connect with pediatric-focused doctors and review practical advice for common baby health concerns.",
    sampleQuestions: [
      "When should I visit a pediatrician for fever?",
      "How often should newborn checkups happen?",
      "What growth milestones should I track each month?",
      "When should I seek urgent care?",
    ],
  },
  {
    slug: "ai-assistant",
    iconLabel: "AI",
    title: "AI Assistant",
    subtitle: "Instant parenting support any time",
    cardDescription: "Ask quick daily-care questions and get clear, actionable next steps.",
    questionCount: 10,
    detailIntro:
      "Use the assistant for everyday parenting questions, routine planning, and practical care reminders.",
    sampleQuestions: [
      "How can I build a simple feeding schedule?",
      "What is a safe room setup for a newborn?",
      "How do I calm a baby during long crying periods?",
      "What should I track in the first three months?",
    ],
  },
  {
    slug: "newborn-care",
    iconLabel: "NB",
    title: "Newborn Care Basics",
    subtitle: "Essential information for new parents",
    cardDescription: "Learn daily newborn care routines and safety basics.",
    questionCount: 10,
    detailIntro:
      "Start with core newborn care practices including hygiene, temperature checks, and safe handling.",
    sampleQuestions: [
      "How often should I bathe my newborn?",
      "How do I clean and care for the umbilical cord area?",
      "How can I check if my baby's temperature is normal?",
      "What are signs that my newborn is uncomfortable?",
    ],
  },
  {
    slug: "feeding-your-baby",
    iconLabel: "FD",
    title: "Feeding Your Newborn",
    subtitle: "Breastfeeding, formula, and beyond",
    cardDescription: "Learn about feeding your newborn and tracking intake.",
    questionCount: 10,
    detailIntro:
      "Explore feeding patterns, hunger cues, and practical ways to track your baby's intake.",
    sampleQuestions: [
      "How can I tell if my baby is getting enough milk?",
      "How often should I feed during the first month?",
      "When should I contact a doctor about feeding problems?",
      "What feeding log is best for daily tracking?",
    ],
  },
  {
    slug: "sleep-patterns",
    iconLabel: "SL",
    title: "Sleep Patterns & Solutions",
    subtitle: "Helping your baby sleep better",
    cardDescription: "Learn healthy sleep patterns and bedtime support techniques.",
    questionCount: 10,
    detailIntro:
      "Build safer and calmer sleep routines with age-appropriate schedules and comfort strategies.",
    sampleQuestions: [
      "How many hours should a newborn sleep daily?",
      "How do I reduce night wakings safely?",
      "What should a bedtime routine include?",
      "How can I improve daytime naps?",
    ],
  },
  {
    slug: "parenting-tips",
    iconLabel: "PT",
    title: "Parenting Tips",
    subtitle: "Daily routines and family support",
    cardDescription: "Practical advice for parenting, communication, and routine planning.",
    questionCount: 10,
    detailIntro:
      "Discover practical tips for balancing family routines, caregiving, and daily baby support.",
    sampleQuestions: [
      "How do I build a realistic daily family routine?",
      "What habits help reduce parenting stress?",
      "How can parents split responsibilities better?",
      "How do I track baby care tasks with my partner?",
    ],
  },
] as const;

export type BabyCommunityTopic = (typeof babyCommunityTopics)[number];
export type BabyCommunityTopicSlug = BabyCommunityTopic["slug"];

const babyCommunityTopicMap: Record<BabyCommunityTopicSlug, BabyCommunityTopic> =
  babyCommunityTopics.reduce(
    (acc, topic) => {
      acc[topic.slug] = topic;
      return acc;
    },
    {} as Record<BabyCommunityTopicSlug, BabyCommunityTopic>,
  );

export function isBabyCommunityTopicSlug(value: string): value is BabyCommunityTopicSlug {
  return Object.prototype.hasOwnProperty.call(babyCommunityTopicMap, value);
}

export function getBabyCommunityTopic(value: string): BabyCommunityTopic | null {
  if (!isBabyCommunityTopicSlug(value)) {
    return null;
  }

  return babyCommunityTopicMap[value];
}