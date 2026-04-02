import UserSiteScaffold from "@/components/layout/UserSiteScaffold";
import { requireUserSession } from "@/lib/auth/require-user-session";

import UserDoctorChatWorkspace from "./user-doctor-chat-workspace";

type ChatPageProps = {
  searchParams?:
    | Promise<Record<string, string | string[] | undefined>>
    | Record<string, string | string[] | undefined>;
};

function getFirst(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

export default async function ChatPage({ searchParams }: ChatPageProps) {
  const resolvedSearchParams = (await searchParams) ?? {};
  const initialDoctorId = getFirst(resolvedSearchParams.doctorId).trim() || null;
  const { user } = await requireUserSession();

  return (
    <UserSiteScaffold>
      <main className="mx-auto w-full max-w-7xl px-4 pb-12 pt-10 sm:px-6 lg:px-8">
        <header className="rounded-[1.8rem] border border-white/65 bg-gradient-to-r from-[#f8dbe6] via-[#efe0f3] to-[#e3e7fd] px-6 py-6 shadow-[0_22px_50px_-36px_rgba(17,54,105,0.45)] sm:px-8">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#2a4479] sm:text-4xl">
            Doctor Messages
          </h1>
          <p className="mt-1 text-sm text-[#516c97]">
            Start a direct conversation with doctors and keep your messages organized.
          </p>
        </header>

        <section className="mt-6">
          <UserDoctorChatWorkspace userId={user.id} initialDoctorId={initialDoctorId} />
        </section>
      </main>
    </UserSiteScaffold>
  );
}
