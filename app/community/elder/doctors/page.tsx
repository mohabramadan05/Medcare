import Link from "next/link";
import type { SVGProps } from "react";

import UserSiteScaffold from "@/components/layout/UserSiteScaffold";
import { loadDoctorCardsForAudience } from "@/lib/community/doctor-directory";

type DoctorsPageProps = {
  searchParams?:
    | Promise<Record<string, string | string[] | undefined>>
    | Record<string, string | string[] | undefined>;
};

function getFirst(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

function normalizeText(value: string) {
  return value.trim().toLowerCase();
}

export default async function ElderDoctorsPage({ searchParams }: DoctorsPageProps) {
  const resolvedSearchParams = (await searchParams) ?? {};
  const rawQuery = getFirst(resolvedSearchParams.q);
  const query = normalizeText(rawQuery);
  const doctors = await loadDoctorCardsForAudience("elder");

  const filteredDoctors = query
    ? doctors.filter((doctor) => {
        const haystack = normalizeText(
          `${doctor.name} ${doctor.specialty} ${doctor.description} ${doctor.tags.join(" ")}`,
        );
        return haystack.includes(query);
      })
    : doctors;

  return (
    <UserSiteScaffold>
      <main className="mx-auto w-full max-w-[1200px] px-5 pb-14 pt-10">
        <header className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-[#274377] sm:text-5xl">
              Find Senior Care Experts
            </h1>
          </div>

          <form method="get" className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              type="search"
              name="q"
              defaultValue={rawQuery}
              placeholder="Search doctors by specialty..."
              className="h-11 w-full min-w-0 rounded-md border border-[#c9d7e5] bg-white/70 px-4 text-sm text-[#35527f] outline-none transition placeholder:text-[#6b7f9e] focus:border-[#9ec1e2] focus:ring-4 focus:ring-[#9ec1e2]/25 sm:w-[300px]"
            />
            {query ? (
              <Link
                href="/community/elder/doctors"
                className="inline-flex h-11 items-center justify-center rounded-md border border-[#b6cbe0] bg-white/80 px-4 text-sm font-semibold text-[#2e4a78] transition hover:bg-white"
              >
                Clear
              </Link>
            ) : null}
          </form>
        </header>

        <p className="mt-5 text-center text-lg text-[#57729a]">
          Verified doctors available for consultations
        </p>

        <section className="mt-6 grid gap-6 lg:grid-cols-3">
          {filteredDoctors.length === 0 ? (
            <article className="rounded-2xl border border-[#c8d8e7] bg-white/75 px-4 py-6 text-center text-[#476187] lg:col-span-3">
              No doctors matched your search. Try another specialty.
            </article>
          ) : (
            filteredDoctors.map((doctor) => (
              <article
                key={doctor.id}
                className="overflow-hidden rounded-[15px] border border-[#9ec8e8]/60 bg-white shadow-[0_8px_25px_rgba(0,0,0,0.1)] transition duration-300 hover:-translate-y-2 hover:shadow-[0_15px_30px_rgba(0,0,0,0.15)]"
              >
                <div className="bg-gradient-to-br from-[#4299e1] to-[#3182ce] px-8 py-8 text-white">
                  <div className="flex items-start gap-6">
                    <div className="inline-flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-white text-[#4299e1]">
                      <DoctorAvatarIcon className="h-9 w-9" />
                    </div>

                    <div>
                      <h2 className="text-2xl font-bold leading-8 tracking-tight">{doctor.name}</h2>
                      <p className="mt-1 text-base text-white/90">{doctor.specialty}</p>
                      <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-white/90">
                        <ShieldIcon className="h-5 w-5" />
                        Verified Specialist
                      </p>
                    </div>
                  </div>
                </div>

                <div className="px-7 py-6">
                  <dl className="grid grid-cols-3 gap-3 text-center">
                    <div>
                      <dt className="text-3xl font-bold text-[#3286af]">{doctor.rating}</dt>
                      <dd className="mt-1 text-xs text-[#718096]">Rating</dd>
                    </div>
                    <div>
                      <dt className="text-3xl font-bold text-[#3286af]">{doctor.yearsExp}</dt>
                      <dd className="mt-1 text-xs text-[#718096]">Years Exp</dd>
                    </div>
                    <div>
                      <dt className="text-3xl font-bold text-[#3286af]">{doctor.responseRate}</dt>
                      <dd className="mt-1 text-xs text-[#718096]">Response Rate</dd>
                    </div>
                  </dl>

                  <div className="my-5 h-px w-full bg-[#d5e0ea]" />

                  <p className="text-base leading-7 text-[#718096]">{doctor.description}</p>

                  <div className="mt-5 flex flex-wrap gap-2.5">
                    {doctor.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-[#f7fafc] px-3 py-1.5 text-sm text-[#3286af]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <p className="mt-5 inline-flex items-center gap-2 text-sm text-[#48bb78]">
                    <span className="h-3.5 w-3.5 rounded-full bg-[#48bb78]" />
                    {doctor.availabilityLabel}
                  </p>

                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <Link
                      href={`/chat?doctorId=${doctor.id}`}
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#4299e1] px-4 text-sm font-semibold text-white transition hover:bg-[#3182ce]"
                    >
                      <MessageIcon className="h-4 w-4" />
                      Message
                    </Link>
                    <button
                      type="button"
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-full border-2 border-[#3285c7] bg-transparent px-4 text-sm font-semibold text-[#2f74ac] transition hover:bg-[#eef6fc]"
                    >
                      <VideoIcon className="h-4 w-4" />
                      Video Call
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}
        </section>

        <div className="mt-6">
          <Link
            href="/community/elder"
            className="inline-flex h-10 items-center justify-center rounded-full border-2 border-[#3a4e77] bg-transparent px-5 text-sm font-medium text-[#3a4e77] transition hover:bg-[#3a4e77] hover:text-white"
          >
            Back to Elder Community
          </Link>
        </div>
      </main>
    </UserSiteScaffold>
  );
}

function DoctorAvatarIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 2a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Z" />
      <path d="M4.5 18.2c0-3.38 3.33-5.2 7.5-5.2s7.5 1.82 7.5 5.2V21H4.5v-2.8Zm3.3.3h1.6v-1.6h1.2v1.6h1.6v1.2h-1.6v1.6H9.4v-1.6H7.8v-1.2Zm5.6 0h3.8v1.2h-3.8v-1.2Z" />
    </svg>
  );
}

function ShieldIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 2 4 5.5v6.2c0 5.04 3.4 9.7 8 10.8 4.6-1.1 8-5.76 8-10.8V5.5L12 2Z" />
    </svg>
  );
}

function MessageIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M4 4h16a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2H9.5L5 20.2V16.5H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm4 5h8v1.5H8V9Zm0 3.5h6v1.5H8v-1.5Z" />
    </svg>
  );
}

function VideoIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h9A2.5 2.5 0 0 1 17 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 3 17.5v-11Zm16 .9 4-2v11l-4-2V7.4Z" />
    </svg>
  );
}
