import Link from "next/link";
import { notFound } from "next/navigation";

import ElderMobilitySafetyFaq from "@/components/community/ElderMobilitySafetyFaq";
import ElderNutritionDietFaq from "@/components/community/ElderNutritionDietFaq";
import ElderSeniorHealthFaq from "@/components/community/ElderSeniorHealthFaq";
import UserSiteScaffold from "@/components/layout/UserSiteScaffold";
import { elderCommunityTopics, getElderCommunityTopic } from "@/lib/community/elder-topics";

type ElderTopicPageProps = {
  params: Promise<{ topic: string }> | { topic: string };
};

export function generateStaticParams() {
  return elderCommunityTopics.map((topic) => ({ topic: topic.slug }));
}

export default async function ElderTopicPage({ params }: ElderTopicPageProps) {
  const { topic: topicSlug } = await params;
  const topic = getElderCommunityTopic(topicSlug);

  if (!topic) {
    notFound();
  }

  if (topicSlug === "senior-health-basics") {
    return (
      <UserSiteScaffold>
        <ElderSeniorHealthFaq />
      </UserSiteScaffold>
    );
  }

  if (topicSlug === "mobility-safety") {
    return (
      <UserSiteScaffold>
        <ElderMobilitySafetyFaq />
      </UserSiteScaffold>
    );
  }

  if (topicSlug === "nutrition-and-diet") {
    return (
      <UserSiteScaffold>
        <ElderNutritionDietFaq />
      </UserSiteScaffold>
    );
  }

  return (
    <UserSiteScaffold>
      <main className="mx-auto w-full max-w-5xl px-4 pb-12 pt-8 sm:px-6 sm:pt-10 lg:px-8">
        <section className="rounded-[1.75rem] border border-[#9fc8e8] bg-white/70 p-5 shadow-[0_24px_55px_-42px_rgba(25,49,90,0.55)] sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5e779d]">Elder Community Topic</p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#2a4479] sm:text-3xl">{topic.title}</h1>
          <p className="mt-2 text-base text-[#35527f]">{topic.subtitle}</p>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-[#365384] sm:text-base">{topic.detailIntro}</p>
        </section>

        <section className="mt-5 rounded-2xl bg-white/75 p-4 shadow-[0_18px_44px_-34px_rgba(26,55,102,0.45)] sm:p-5">
          <h2 className="text-xl font-extrabold tracking-tight text-[#274377] sm:text-2xl">Suggested Questions</h2>
          <p className="mt-2 text-sm text-[#5f7498]">{topic.questionCount} starter questions for this topic.</p>

          <div className="mt-3.5 grid gap-2.5 md:grid-cols-2">
            {topic.sampleQuestions.map((question) => (
              <article key={question} className="rounded-xl border border-[#d7e4f2] bg-[#f7fbff] px-3 py-2.5">
                <p className="text-sm font-semibold leading-6 text-[#2f4d7b]">{question}</p>
              </article>
            ))}
          </div>
        </section>

        <div className="mt-6 flex flex-wrap gap-2.5">
          <Link
            href="/community/elder"
            className="inline-flex h-10 items-center justify-center rounded-lg border border-[#b6cbe0] bg-white/70 px-4 text-xs font-semibold text-[#2e4a78] transition hover:bg-white sm:text-sm"
          >
            Back to Elder Community
          </Link>
        </div>
      </main>
    </UserSiteScaffold>
  );
}
