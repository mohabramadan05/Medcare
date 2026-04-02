export const elderCommunityTopics = [
  {
    slug: "senior-health-basics",
    iconLabel: "SH",
    title: "Senior Health Basics",
    subtitle: "Essential healthy-aging guidance",
    cardDescription: "Understand common senior health priorities and prevention basics.",
    questionCount: 10,
    detailIntro:
      "Start with practical guidance on routine checkups, chronic condition awareness, and day-to-day health maintenance for older adults.",
    sampleQuestions: [
      "What regular health checks should seniors track?",
      "How can we manage multiple medications safely?",
      "What warning signs need urgent medical attention?",
      "How do we plan preventive care for healthy aging?",
    ],
  },
  {
    slug: "mobility-safety",
    iconLabel: "MS",
    title: "Mobility Safety",
    subtitle: "Fall prevention and safe movement",
    cardDescription: "Learn safer movement habits and home safety improvements.",
    questionCount: 10,
    detailIntro:
      "Improve mobility confidence with practical fall-prevention strategies, balance support ideas, and safer home setup recommendations.",
    sampleQuestions: [
      "What changes reduce fall risk at home?",
      "Which exercises support stability and balance?",
      "How do caregivers assist mobility safely?",
      "When should walking aids be considered?",
    ],
  },
  {
    slug: "nutrition-and-diet",
    iconLabel: "ND",
    title: "Nutrition and Diet",
    subtitle: "Meal planning for senior wellness",
    cardDescription: "Build balanced meal routines tailored for seniors.",
    questionCount: 10,
    detailIntro:
      "Explore nutrition patterns that support energy, strength, and chronic-condition management for older adults.",
    sampleQuestions: [
      "What nutrients are most important for seniors?",
      "How can we improve appetite safely?",
      "What meals help with heart and bone health?",
      "How much hydration is recommended daily?",
    ],
  },
  {
    slug: "doctors",
    iconLabel: "DR",
    title: "Doctors",
    subtitle: "Connect with senior-care specialists",
    cardDescription: "Ask geriatric-focused professionals for trusted guidance.",
    questionCount: 10,
    detailIntro:
      "Find practical support from healthcare professionals for senior checkups, chronic condition questions, and ongoing care planning.",
    sampleQuestions: [
      "How often should seniors see a doctor?",
      "Which specialist is best for mobility concerns?",
      "What information should caregivers bring to appointments?",
      "How can care plans be coordinated across providers?",
    ],
  },
  {
    slug: "ai-assistant",
    iconLabel: "AI",
    title: "AI Assistant",
    subtitle: "Instant elder-care support",
    cardDescription: "Get quick answers for daily elder-care questions.",
    questionCount: 10,
    detailIntro:
      "Use the assistant for fast guidance on routines, reminders, and common caregiving decisions for senior care.",
    sampleQuestions: [
      "How can I build a daily medication routine?",
      "What should I track after a hospital discharge?",
      "How do I structure safe daily activity?",
      "What caregiving tasks should be shared in a family plan?",
    ],
  },
] as const;

export type ElderCommunityTopic = (typeof elderCommunityTopics)[number];
export type ElderCommunityTopicSlug = ElderCommunityTopic["slug"];

const elderCommunityTopicMap: Record<ElderCommunityTopicSlug, ElderCommunityTopic> =
  elderCommunityTopics.reduce(
    (acc, topic) => {
      acc[topic.slug] = topic;
      return acc;
    },
    {} as Record<ElderCommunityTopicSlug, ElderCommunityTopic>,
  );

export function isElderCommunityTopicSlug(value: string): value is ElderCommunityTopicSlug {
  return Object.prototype.hasOwnProperty.call(elderCommunityTopicMap, value);
}

export function getElderCommunityTopic(value: string): ElderCommunityTopic | null {
  if (!isElderCommunityTopicSlug(value)) {
    return null;
  }

  return elderCommunityTopicMap[value];
}
