import Link from "next/link";
import type { SVGProps } from "react";

import UserSiteScaffold from "@/components/layout/UserSiteScaffold";
import type { BabyGuideIcon, BabyGuidePageData } from "@/lib/community/baby-guides";

export default function BabyGuidePage({ data }: { data: BabyGuidePageData }) {
  return (
    <UserSiteScaffold>
      <main className="pb-12">
        <header className="border-y border-[#d4dde4] bg-[#e7ecef] px-5 py-7 text-center shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
          <h1 className="text-[1.9rem] font-bold tracking-tight text-[#2d3748] sm:text-[2.9rem]">{data.title}</h1>
          <p className="mx-auto mt-2.5 max-w-3xl text-[0.98rem] leading-6 text-[#64748d] sm:text-[1.2rem] sm:leading-8">
            {data.subtitle}
          </p>
        </header>

        <div className="mx-auto w-full max-w-[1200px] px-5 pt-10">
          <section className="mx-auto max-w-[920px] space-y-8">
            {data.categories.map((category, categoryIndex) => (
              <article key={category.key}>
                <div className="mb-4 flex items-center gap-2.5">
                  <CategoryIcon icon={category.icon} className="h-6 w-6 text-[#3286af] sm:h-7 sm:w-7" />
                  <h2 className="text-[1.55rem] font-semibold text-[#3286af] sm:text-[2rem]">{category.title}</h2>
                </div>

                <div className="overflow-hidden rounded-2xl border border-[#dbe3ea] bg-[#f8f8f8] shadow-[0_5px_15px_rgba(0,0,0,0.08)]">
                  {category.questions.map((question, questionIndex) => (
                    <details
                      key={question.id}
                      className="group border-b border-[#d4dde5] px-4 py-4 last:border-b-0 sm:px-5 sm:py-5"
                      open={categoryIndex === 0 && questionIndex === 0}
                    >
                      <summary className="flex cursor-pointer list-none items-start gap-4 [&::-webkit-details-marker]:hidden">
                        <span className="mt-1 inline-flex h-7 min-w-10 shrink-0 items-center justify-center rounded-full bg-[#3286af] px-2.5 text-[0.76rem] font-semibold leading-none text-white sm:h-8 sm:min-w-11 sm:text-[0.82rem]">
                          Q{question.id}
                        </span>
                        <span className="flex-1 text-[1.02rem] font-semibold leading-7 text-[#1f3658] sm:text-[1.3rem] sm:leading-[2rem]">
                          {question.question}
                        </span>
                      </summary>
                      <p className="mt-3 rounded-xl border-l-4 border-[#3286af] bg-[#dfe3e8] px-4 py-2.5 text-[0.92rem] leading-6 text-[#233e63] sm:px-5 sm:py-3 sm:text-[1.05rem] sm:leading-7">
                        {question.answer}
                      </p>
                    </details>
                  ))}
                </div>
              </article>
            ))}
          </section>

          <div className="mx-auto mt-12 flex max-w-[920px] flex-wrap items-center justify-between gap-3 border-t border-[#d9e5f1] pt-8">
            {data.previous ? (
              <Link
                href={data.previous.href}
                className="inline-flex items-center gap-2 rounded-full bg-[#7bb2c1] px-6 py-3 text-sm font-semibold text-black transition hover:-translate-y-0.5 hover:bg-[#ff9fa8]"
              >
                <ArrowLeftIcon className="h-4 w-4" />
                {data.previous.label}
              </Link>
            ) : (
              <span />
            )}

            {data.next ? (
              <Link
                href={data.next.href}
                className="inline-flex items-center gap-2 rounded-full bg-[#7bb2c1] px-6 py-3 text-sm font-semibold text-black transition hover:-translate-y-0.5 hover:bg-[#ff9fa8]"
              >
                {data.next.label}
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            ) : (
              <span />
            )}
          </div>
        </div>
      </main>
    </UserSiteScaffold>
  );
}

function CategoryIcon({
  icon,
  className,
}: {
  icon: BabyGuideIcon;
  className?: string;
}) {
  if (icon === "baby") return <BabyIcon className={className} />;
  if (icon === "thermometer") return <ThermometerIcon className={className} />;
  if (icon === "heart") return <HeartIcon className={className} />;
  if (icon === "utensils") return <UtensilsIcon className={className} />;
  if (icon === "bottle") return <BottleIcon className={className} />;
  if (icon === "apple") return <AppleIcon className={className} />;
  if (icon === "bed") return <BedIcon className={className} />;
  if (icon === "moon") return <MoonIcon className={className} />;
  return <ChildIcon className={className} />;
}

function ArrowLeftIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5m7 7-7-7 7-7" />
    </svg>
  );
}

function ArrowRightIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-7-7 7 7-7 7" />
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

function ThermometerIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M14 14.8V5a2 2 0 1 0-4 0v9.8a4.5 4.5 0 1 0 4 0ZM12 20a2.5 2.5 0 0 1-1-4.8V7h2v8.2a2.5 2.5 0 0 1-1 4.8Z" />
    </svg>
  );
}

function HeartIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 21s-7-4.4-9.3-8.2C.9 9.8 2.4 6 6.1 6c2.2 0 3.2 1.2 3.9 2.3.7-1.1 1.7-2.3 3.9-2.3 3.7 0 5.2 3.8 3.4 6.8C19 16.6 12 21 12 21Z" />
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

function BottleIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M9 2h6v2h-1v3.2l3.2 4.6c1.6 2.3 0 5.2-2.8 5.2H9.6c-2.8 0-4.4-2.9-2.8-5.2L10 7.2V4H9V2Zm3 2v3h-1v1h2V7h-1V4Zm-1.6 6.5-2 2.9c-.7 1 0 2.3 1.2 2.3h4.8c1.2 0 1.9-1.3 1.2-2.3l-2-2.9h-3.2Z" />
    </svg>
  );
}

function AppleIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M15.7 3.1c-1 .1-2.2.8-2.8 1.7-.5.7-.9 1.7-.7 2.6 1 .1 2.1-.5 2.7-1.3.6-.8 1-1.8.8-3ZM18.8 12.4c0-2-1.6-3-2.5-3.5-.7-.4-1.6-.6-2.4-.6-1.1 0-2 .3-2.7.3-.8 0-1.6-.3-2.7-.3-1 0-2 .3-2.8 1-.8.7-1.5 2-1.5 3.6 0 1.5.6 3.1 1.3 4.4.8 1.4 1.9 3 3.3 3 .8 0 1.2-.2 2-.2.8 0 1.3.2 2 .2 1.4 0 2.4-1.4 3.2-2.8.5-.9.8-1.8 1-2.5-1.3-.5-2.2-1.9-2.2-3.6Z" />
    </svg>
  );
}

function BedIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M3 4h2v7h14a3 3 0 0 1 3 3v6h-2v-2H5v2H3V4Zm4 6h4a2 2 0 1 0 0-4H7v4Z" />
    </svg>
  );
}

function MoonIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M14.5 2.2a9 9 0 1 0 7.3 12.8A8 8 0 1 1 14.5 2.2Z" />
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
