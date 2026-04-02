import type { ReactElement, SVGProps } from "react";

import UserSiteScaffold from "@/components/layout/UserSiteScaffold";

type FeaturedArticle = {
  category: string;
  title: string;
  excerpt: string;
  author: string;
  readTime: string;
  href: string;
  Icon: (props: SVGProps<SVGSVGElement>) => ReactElement;
};

type WeeklyGuide = {
  title: string;
  description: string;
  href: string;
  Icon: (props: SVGProps<SVGSVGElement>) => ReactElement;
};

const featuredArticles: readonly FeaturedArticle[] = [
  {
    category: "Newborn Care",
    title: "The Ultimate Newborn Sleep Guide",
    excerpt:
      "Learn about newborn sleep patterns, safe sleep practices, and tips for establishing healthy sleep habits from day one.",
    author: "By Dr. Sarah Johnson",
    readTime: "8 min read",
    href: "https://www.babysleepsite.com/newborns/newborn-sleep-schedules-by-week/",
    Icon: BabyIcon,
  },
  {
    category: "Feeding",
    title: "Starting Solids: A Complete Guide",
    excerpt:
      "When and how to introduce solid foods, signs of readiness, and best first foods for your baby.",
    author: "By Nutritionist Maria Garcia",
    readTime: "12 min read",
    href: "https://www.cdc.gov/infant-toddler-nutrition/foods-and-drinks/when-what-and-how-to-introduce-solid-foods.html",
    Icon: UtensilsIcon,
  },
  {
    category: "Health & Wellness",
    title: "Understanding Baby Vaccinations",
    excerpt:
      "A comprehensive guide to the vaccination schedule, what to expect, and how to comfort your baby during shots.",
    author: "By Dr. Michael Chen",
    readTime: "10 min read",
    href: "https://www.cdc.gov/vaccines/imz-schedules/child-easyread.html",
    Icon: HeartbeatIcon,
  },
  {
    category: "Development",
    title: "Milestones: 0-6 Months",
    excerpt:
      "Track your baby's development from newborn to six months, including physical, cognitive, and social milestones.",
    author: "By Child Development Expert Lisa Brown",
    readTime: "15 min read",
    href: "https://www.cdc.gov/act-early/milestones/6-months.html",
    Icon: ChildIcon,
  },
  {
    category: "Health & Wellness",
    title: "Managing Common Childhood Illnesses",
    excerpt:
      "How to recognize and care for common illnesses like colds, ear infections, and fevers in babies and toddlers.",
    author: "By Dr. James Wilson",
    readTime: "14 min read",
    href: "https://lbucommunityclinic.org/a-parents-guide-to-managing-common-childhood-illnesses/",
    Icon: HealthCareIcon,
  },
  {
    category: "Development",
    title: "Building Your Baby's Brain",
    excerpt:
      "Simple, science-backed activities to support cognitive development and create neural connections in your baby's first year.",
    author: "By Developmental Psychologist Dr. Emma Roberts",
    readTime: "11 min read",
    href: "https://whitneyfox-medium.com/parenting/10-simple-brain-boosting-infant-cognitive-development-activities-first-year-a-parents-guide/",
    Icon: BrainIcon,
  },
];

const weeklyGuides: readonly WeeklyGuide[] = [
  {
    title: "Newborn Weekly Guide",
    description:
      "Week-by-week development, care tips, and what to expect during the first month with your newborn.",
    href: "https://www.parents.com/baby/development/growth/baby-development-week-by-week/#toc-newborn-baby-milestones-by-week",
    Icon: CalendarIcon,
  },
  {
    title: "1-3 Month Guide",
    description:
      "Tracking development, establishing routines, and understanding your baby's growing needs.",
    href: "https://www.parents.com/baby/development/growth/baby-development-week-by-week/#toc-1-month-baby-milestones-by-week",
    Icon: CarriageIcon,
  },
  {
    title: "4-6 Month Guide",
    description:
      "Preparing for solids, sleep changes, and supporting your baby's increasing mobility and curiosity.",
    href: "https://www.parents.com/baby/development/growth/baby-development-week-by-week/#toc-4-month-baby-milestones-by-week",
    Icon: ChildIcon,
  },
  {
    title: "7-12 Month Guide",
    description:
      "Crawling, standing, first words, and navigating the exciting changes of the second half of the first year.",
    href: "https://www.parents.com/baby/development/growth/baby-development-week-by-week/#toc-7-month-baby-milestones-by-week",
    Icon: WalkingIcon,
  },
];

export default function ParentingTipsPage() {
  return (
    <UserSiteScaffold>
      <main className="pb-14">
        <section className="border-y border-[#d4dde4] bg-[#e7ecef] px-5 py-12 text-center shadow-[0_2px_8px_rgba(0,0,0,0.1)]">
          <h1 className="text-3xl font-semibold tracking-tight text-[#2d3748] sm:text-5xl">Learning Hub</h1>
          <p className="mx-auto mt-3 max-w-4xl text-base text-[#64748d] sm:text-xl">
            Expert-curated articles and guides for every stage of your baby&apos;s development
          </p>
        </section>

        <div className="mx-auto w-full max-w-[1200px] px-5 pt-14">
          <section>
            <h2 className="text-center text-3xl font-semibold tracking-tight text-[#2d3748] sm:text-5xl">
              Featured Articles
            </h2>
            <p className="mx-auto mt-3 max-w-4xl text-center text-base text-[#64748d] sm:text-xl">
              Trusted information from pediatricians and childcare experts
            </p>

            <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3">
              {featuredArticles.map((article) => (
                <article
                  key={article.title}
                  className="overflow-hidden rounded-2xl bg-white shadow-[0_10px_30px_rgba(0,0,0,0.1)] transition hover:-translate-y-1.5"
                >
                  <a href={article.href} target="_blank" rel="noreferrer">
                    <div className="flex h-[190px] items-center justify-center bg-gradient-to-r from-[#d9e6f3] to-[#efdde8]">
                      <article.Icon className="h-12 w-12 text-[#3286af]" />
                    </div>
                  </a>

                  <div className="p-6">
                    <p className="text-sm font-bold uppercase tracking-wide text-[#3286af]">{article.category}</p>
                    <h3 className="mt-3 text-2xl font-semibold leading-9 text-[#1f3658] sm:text-[2rem] sm:leading-[2.6rem]">
                      {article.title}
                    </h3>
                    <p className="mt-4 text-lg leading-8 text-[#64748d]">{article.excerpt}</p>

                    <div className="mt-4 flex items-center justify-between gap-4 text-base text-[#627aa0]">
                      <span>{article.author}</span>
                      <span className="inline-flex items-center gap-2">
                        <ClockIcon className="h-5 w-5" />
                        {article.readTime}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-10 text-center">
              <button
                type="button"
                className="inline-flex items-center justify-center rounded-full bg-[#7bb2c1] px-10 py-3 text-lg font-semibold text-black transition hover:bg-[#ff9fa8]"
              >
                View All Articles
              </button>
            </div>
          </section>

          <section className="mt-16">
            <h2 className="text-center text-3xl font-semibold tracking-tight text-[#2d3748] sm:text-5xl">
              Weekly Guides
            </h2>
            <p className="mx-auto mt-3 max-w-4xl text-center text-base text-[#64748d] sm:text-xl">
              Age-specific information tailored to your baby&apos;s development stage
            </p>

            <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3">
              {weeklyGuides.map((guide) => (
                <article
                  key={guide.title}
                  className="rounded-[2rem] bg-white px-7 py-8 text-center shadow-[0_10px_30px_rgba(0,0,0,0.08)]"
                >
                  <div className="mx-auto flex h-[88px] w-[88px] items-center justify-center rounded-full bg-gradient-to-br from-[#3286af] to-[#4153ad] text-white">
                    <guide.Icon className="h-9 w-9" />
                  </div>

                  <h3 className="mt-6 text-2xl font-semibold leading-9 text-[#1f3658] sm:text-[2rem] sm:leading-[2.6rem]">
                    {guide.title}
                  </h3>
                  <p className="mt-4 text-lg leading-8 text-[#64748d]">{guide.description}</p>

                  <a href={guide.href} target="_blank" rel="noreferrer">
                    <span className="mt-6 inline-flex items-center justify-center rounded-full border-2 border-[#3286af] px-7 py-2.5 text-base font-semibold text-[#3286af] transition hover:bg-[#3286af] hover:text-white">
                      Explore Guide
                    </span>
                  </a>
                </article>
              ))}
            </div>
          </section>
        </div>
      </main>
    </UserSiteScaffold>
  );
}

function ClockIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="9" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 7v5l3 2" />
    </svg>
  );
}

function BabyIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 2a2.7 2.7 0 1 1 0 5.4A2.7 2.7 0 0 1 12 2Zm-4 8.6 2.8 2.2-1.3 3a1.2 1.2 0 1 0 2.2.9l.9-2.1.9 2.1a1.2 1.2 0 1 0 2.2-.9l-1.3-3 2.8-2.2a1.2 1.2 0 1 0-1.5-1.9l-2.4 1.9h-2.8l-2.4-1.9a1.2 1.2 0 1 0-1.5 1.9Z" />
      <path d="M4 20.2a1.2 1.2 0 0 0 1.7 0l2.2-2.2-1.8-1.8-2.2 2.3a1.2 1.2 0 0 0 0 1.7Zm16.1 0a1.2 1.2 0 0 1-1.7 0L16.2 18l1.8-1.8 2.2 2.3c.5.5.5 1.2-.1 1.7Z" />
    </svg>
  );
}

function UtensilsIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M7.5 2a3.5 3.5 0 0 1 0 7H7V22H5V9h-.5a3.5 3.5 0 1 1 3-5.6A3.5 3.5 0 0 1 7.5 2Zm8 0h2v11.5a4.5 4.5 0 1 1-2 0V2Z" />
    </svg>
  );
}

function HeartbeatIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 21s-7-4.4-9.3-8.2C.9 9.8 2.4 6 6.1 6c2.2 0 3.2 1.2 3.9 2.3.7-1.1 1.7-2.3 3.9-2.3 3.7 0 5.2 3.8 3.4 6.8C19 16.6 12 21 12 21Zm-3-8h2l1-2.2 1.3 3 1-1.8H16" />
    </svg>
  );
}

function ChildIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 2a4 4 0 1 1 0 8 4 4 0 0 1 0-8Zm-6 17c0-3 2.5-4.8 6-4.8s6 1.8 6 4.8V22H6v-3Zm3-1h2v-2h2v2h2v2h-2v2h-2v-2H9v-2Z" />
    </svg>
  );
}

function HealthCareIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M3 6a2 2 0 0 1 2-2h2v2h10V4h2a2 2 0 0 1 2 2v3H3V6Zm0 5h18v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7Zm8 1h2v2h2v2h-2v2h-2v-2H9v-2h2v-2Z" />
    </svg>
  );
}

function BrainIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M9 2a4 4 0 0 0-3.8 5.2A3.5 3.5 0 0 0 4 10.5a3.5 3.5 0 0 0 1.2 2.7A4 4 0 0 0 9 18h1V2H9Zm6 0h-1v16h1a4 4 0 0 0 3.8-4.8 3.5 3.5 0 0 0 1.2-2.7 3.5 3.5 0 0 0-1.2-2.7A4 4 0 0 0 15 2Z" />
    </svg>
  );
}

function CalendarIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M7 2h2v2h6V2h2v2h1.5A2.5 2.5 0 0 1 21 6.5v13a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 19.5v-13A2.5 2.5 0 0 1 5.5 4H7V2Zm12 8H5v9.5c0 .3.2.5.5.5h13c.3 0 .5-.2.5-.5V10ZM5 8h14V6.5c0-.3-.2-.5-.5-.5h-13c-.3 0-.5.2-.5.5V8Z" />
    </svg>
  );
}

function CarriageIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M4 10a6 6 0 0 1 12 0H4Zm0 2h12a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Zm2 7a2 2 0 1 0 2 2 2 2 0 0 0-2-2Zm10 0a2 2 0 1 0 2 2 2 2 0 0 0-2-2Z" />
    </svg>
  );
}

function WalkingIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M13 4a2.2 2.2 0 1 1-4.4 0A2.2 2.2 0 0 1 13 4Zm-2 4 2.8 1.6a2 2 0 0 1 .9 2l-.3 2.6 2.2 2.3-1.5 1.4-2.8-2.9a2 2 0 0 1-.5-1.5l.2-1.9-1.3-.7-1 2.2a2 2 0 0 1-.6.8l-2.6 2-1.2-1.6 2.1-1.7 1.5-3.4A2 2 0 0 1 11 8Z" />
    </svg>
  );
}
