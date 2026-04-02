import Link from "next/link";
import type { SVGProps } from "react";

import {
  createBabyFromProfileAction,
  createElderFromProfileAction,
  linkPatientFromProfileAction,
  logoutFromProfileAction,
  scheduleAppointmentFromProfileAction,
} from "@/app/profile/actions";
import UserSiteScaffold from "@/components/layout/UserSiteScaffold";
import { requireUserSession } from "@/lib/auth/require-user-session";

type ProfileSearchParams = {
  notice?: string | string[];
  error?: string | string[];
  reason?: string | string[];
  modal?: string | string[];
  prefillPatient?: string | string[];
};

type ProfilePageProps = {
  searchParams?: Promise<ProfileSearchParams> | ProfileSearchParams;
};

type BabyLinkRow = {
  baby_id: string;
};

type ElderLinkRow = {
  elder_id: string;
};

type BabyRow = {
  id: string;
  patient_code: string | null;
  name: string | null;
  gender: string | null;
  date_of_birth: string | null;
  congenital_problems: string | null;
  created_at: string | null;
};

type ElderRow = {
  id: string;
  patient_code: string | null;
  full_name: string | null;
  age: number | null;
  date_of_birth: string | null;
  blood_type: string | null;
  created_at: string | null;
};

type LinkedPatientCard = {
  id: string;
  patientType: "baby" | "elder";
  code: string;
  name: string;
  meta: string;
  note: string;
  linkedAt: string;
  profileHref: string;
  appointmentHref: string;
  monitoringHref: string;
};

function getSearchValue(value: string | string[] | undefined) {
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }

  return value ?? "";
}

function getNoticeMessage(notice: string) {
  if (notice === "patient-linked") {
    return "Patient linked successfully.";
  }

  if (notice === "appointment-created") {
    return "Appointment scheduled successfully.";
  }

  if (notice === "baby-created") {
    return "Baby profile created and linked successfully.";
  }

  if (notice === "elder-created") {
    return "Elder profile created and linked successfully.";
  }

  return "";
}

function getErrorMessage(error: string, reason: string) {
  if (error === "invalid-link-input") {
    return "Please choose patient type and enter a valid patient code.";
  }

  if (error === "link-patient-failed") {
    if (reason) {
      return `Could not link this patient. ${reason}`;
    }

    return "Could not link this patient. Check the code and try again.";
  }

  if (error === "schedule-appointment-failed") {
    return "Could not schedule appointment. Check the patient, date, and time.";
  }

  if (error === "invalid-create-input") {
    return "Please fill the required patient fields before creating.";
  }

  if (error === "create-baby-failed") {
    return reason
      ? `Could not create the baby profile. ${reason}`
      : "Could not create the baby profile.";
  }

  if (error === "create-elder-failed") {
    return reason
      ? `Could not create the elder profile. ${reason}`
      : "Could not create the elder profile.";
  }

  return "";
}

function resolveProfileModal(value: string | string[] | undefined) {
  const raw = getSearchValue(value);
  return raw === "new-appointment" ? "new-appointment" : null;
}

function resolvePrefillPatientSelection(value: string | string[] | undefined) {
  const raw = getSearchValue(value);
  if (!raw) return null;

  const [patientType, patientId] = raw.split(":");
  if ((patientType !== "baby" && patientType !== "elder") || !patientId) {
    return null;
  }

  return `${patientType}:${patientId}`;
}

function buildProfileAppointmentHref(prefillPatientSelection: string) {
  const query = new URLSearchParams();
  query.set("modal", "new-appointment");
  query.set("prefillPatient", prefillPatientSelection);
  return `/profile?${query.toString()}`;
}

function getInitials(name: string) {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) return "US";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return `${parts[0][0] ?? "U"}${parts[1][0] ?? "S"}`.toUpperCase();
}

function formatDate(value: string | null | undefined) {
  if (!value) return "-";

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "-";

  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
}

function calculateAgeFromDob(params: {
  dateOfBirth: string | null;
  patientType: "baby" | "elder";
  fallbackYears?: number | null;
}) {
  if (typeof params.fallbackYears === "number" && Number.isFinite(params.fallbackYears)) {
    return `${params.fallbackYears} years`;
  }

  if (!params.dateOfBirth) {
    return params.patientType === "baby" ? "Unknown age" : "Age unavailable";
  }

  const dob = new Date(params.dateOfBirth);
  const now = new Date();

  if (Number.isNaN(dob.getTime()) || dob > now) {
    return params.patientType === "baby" ? "Unknown age" : "Age unavailable";
  }

  const months =
    (now.getFullYear() - dob.getFullYear()) * 12 +
    (now.getMonth() - dob.getMonth()) -
    (now.getDate() < dob.getDate() ? 1 : 0);

  if (params.patientType === "baby") {
    if (months < 24) {
      const safeMonths = Math.max(months, 0);
      return `${safeMonths} month${safeMonths === 1 ? "" : "s"}`;
    }

    const years = Math.max(Math.floor(months / 12), 0);
    return `${years} year${years === 1 ? "" : "s"}`;
  }

  const years = Math.max(Math.floor(months / 12), 0);
  return `${years} years`;
}

function sortByLinkedDateDesc(a: LinkedPatientCard, b: LinkedPatientCard) {
  const aMs = new Date(a.linkedAt).getTime();
  const bMs = new Date(b.linkedAt).getTime();

  if (!Number.isFinite(aMs) && !Number.isFinite(bMs)) return 0;
  if (!Number.isFinite(aMs)) return 1;
  if (!Number.isFinite(bMs)) return -1;

  return bMs - aMs;
}

export default async function ProfilePage({ searchParams }: ProfilePageProps) {
  const resolvedSearchParams = (await searchParams) ?? {};
  const noticeCode = getSearchValue(resolvedSearchParams.notice);
  const errorCode = getSearchValue(resolvedSearchParams.error);
  const errorReason = getSearchValue(resolvedSearchParams.reason);
  const activeModal = resolveProfileModal(resolvedSearchParams.modal);
  const prefillPatientSelection = resolvePrefillPatientSelection(
    resolvedSearchParams.prefillPatient,
  );
  const noticeMessage = getNoticeMessage(noticeCode);
  const errorMessage = getErrorMessage(errorCode, errorReason);

  const { supabase, user, profile } = await requireUserSession();
  const fullName = profile?.full_name?.trim() || String(user.user_metadata?.full_name || "User");
  const roleLabel = "User";

  const [babyLinksRes, elderLinksRes] = await Promise.all([
    supabase.from("user_babies").select("baby_id").eq("user_id", user.id),
    supabase.from("user_elders").select("elder_id").eq("user_id", user.id),
  ]);

  if (babyLinksRes.error) {
    console.error("Profile baby links query failed:", babyLinksRes.error.message);
  }

  if (elderLinksRes.error) {
    console.error("Profile elder links query failed:", elderLinksRes.error.message);
  }

  const babyLinks = (babyLinksRes.data as BabyLinkRow[] | null) ?? [];
  const elderLinks = (elderLinksRes.data as ElderLinkRow[] | null) ?? [];

  const babyIds = Array.from(new Set(babyLinks.map((row) => row.baby_id).filter(Boolean)));
  const elderIds = Array.from(new Set(elderLinks.map((row) => row.elder_id).filter(Boolean)));

  const [babiesRes, eldersRes] = await Promise.all([
    babyIds.length > 0
      ? supabase
          .from("babies")
          .select("id, patient_code, name, gender, date_of_birth, congenital_problems, created_at")
          .in("id", babyIds)
      : Promise.resolve({ data: [], error: null }),
    elderIds.length > 0
      ? supabase
          .from("elders")
          .select("id, patient_code, full_name, age, date_of_birth, blood_type, created_at")
          .in("id", elderIds)
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (babiesRes.error) {
    console.error("Profile babies query failed:", babiesRes.error.message);
  }

  if (eldersRes.error) {
    console.error("Profile elders query failed:", eldersRes.error.message);
  }

  const babies = (babiesRes.data as BabyRow[] | null) ?? [];
  const elders = (eldersRes.data as ElderRow[] | null) ?? [];

  const linkedPatients: LinkedPatientCard[] = [
    ...babies.map((baby) => {
      const ageLabel = calculateAgeFromDob({
        dateOfBirth: baby.date_of_birth,
        patientType: "baby",
      });

      const gender = baby.gender?.trim();
      const code = baby.patient_code || `B-${baby.id.slice(0, 6).toUpperCase()}`;

      return {
        id: baby.id,
        patientType: "baby" as const,
        code,
        name: baby.name?.trim() || "Unnamed Baby",
        meta: gender ? `${ageLabel} - ${gender}` : ageLabel,
        note: baby.congenital_problems?.trim() || "No congenital problems recorded",
        linkedAt: baby.created_at ?? "",
        profileHref: `/patients/babies/${baby.id}`,
        appointmentHref: buildProfileAppointmentHref(`baby:${baby.id}`),
        monitoringHref: `/patients/babies/${baby.id}/monitoring`,
      };
    }),
    ...elders.map((elder) => {
      const ageLabel = calculateAgeFromDob({
        dateOfBirth: elder.date_of_birth,
        fallbackYears: elder.age,
        patientType: "elder",
      });

      const bloodType = elder.blood_type?.trim();
      const code = elder.patient_code || `E-${elder.id.slice(0, 6).toUpperCase()}`;

      return {
        id: elder.id,
        patientType: "elder" as const,
        code,
        name: elder.full_name?.trim() || "Unnamed Elder",
        meta: bloodType ? `${ageLabel} - Blood ${bloodType}` : ageLabel,
        note: "Linked elder patient",
        linkedAt: elder.created_at ?? "",
        profileHref: `/patients/elders/${elder.id}`,
        appointmentHref: buildProfileAppointmentHref(`elder:${elder.id}`),
        monitoringHref: `/patients/elders/${elder.id}/monitoring`,
      };
    }),
  ].sort(sortByLinkedDateDesc);

  const appointmentOptions = linkedPatients.map((patient) => ({
    value: `${patient.patientType}:${patient.id}`,
    label: `${patient.name} (${patient.code})`,
  }));

  const defaultAppointmentSelection =
    prefillPatientSelection &&
    appointmentOptions.some((option) => option.value === prefillPatientSelection)
      ? prefillPatientSelection
      : appointmentOptions[0]?.value ?? "";

  const initials = getInitials(fullName);

  return (
    <UserSiteScaffold>
      <main className="mx-auto w-full max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8">
        <section className="rounded-[2rem] border border-white/65 bg-gradient-to-r from-[#f8dbe6] via-[#efe0f3] to-[#e3e7fd] p-6 shadow-[0_22px_50px_-36px_rgba(17,54,105,0.45)] sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#3e8cc4] to-[#6950b5] text-xl font-semibold text-white shadow-[0_14px_26px_-18px_rgba(40,80,150,0.9)]">
                {initials}
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#6f7ea0]" data-i18n="profile_account">
                  Account
                </p>
                <h1 className="text-3xl font-extrabold tracking-tight text-[#2a4479] sm:text-4xl">{fullName}</h1>
                <p className="mt-1 text-sm text-[#516c97]" data-i18n="profile_manage_desc">
                  Manage your account and linked patients in one place.
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-white/75 px-4 py-3 text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#6f7ea0]" data-i18n="profile_linked_patients">
                Linked Patients
              </p>
              <p className="mt-1 text-3xl font-bold tracking-tight text-[#2f4c83]">{linkedPatients.length}</p>
              <form action={logoutFromProfileAction} className="mt-3">
                <button
                  type="submit"
                  className="inline-flex h-9 w-full items-center justify-center rounded-full bg-[#d95d79] px-4 text-xs font-semibold uppercase tracking-[0.06em] text-white transition hover:bg-[#c24f69]"
                >
                  Log Out
                </button>
              </form>
            </div>
          </div>
        </section>

        {noticeMessage ? (
          <p className="mt-5 rounded-xl border border-[#caebda] bg-[#eefbf4] px-4 py-3 text-sm font-semibold text-[#2d6a4f]">
            {noticeMessage}
          </p>
        ) : null}

        {errorMessage &&
        !(activeModal === "new-appointment" && errorCode === "schedule-appointment-failed") ? (
          <p className="mt-5 rounded-xl border border-[#f5d2da] bg-[#fff3f6] px-4 py-3 text-sm font-semibold text-[#9b4154]">
            {errorMessage}
          </p>
        ) : null}

        <section className="mt-6 grid gap-6 xl:grid-cols-[1.1fr_1fr]">
          <article className="rounded-[1.6rem] bg-white/90 p-6 shadow-[0_20px_45px_-35px_rgba(19,52,97,0.45)] ring-1 ring-white/70">
            <h2 className="text-2xl font-bold tracking-tight text-[#2f4c83]" data-i18n="profile_user_information">User Information</h2>
            <p className="mt-1 text-sm text-[#5a7096]" data-i18n="profile_user_information_desc">
              Core profile details for your account.
            </p>

            <dl className="mt-5 grid gap-3 sm:grid-cols-2">
              <InfoTile label="Full Name" labelKey="profile_label_full_name" value={fullName} />
              <InfoTile label="Email" labelKey="profile_label_email" value={user.email ?? "-"} />
              <InfoTile label="Role" labelKey="profile_label_role" value={roleLabel} />
              <InfoTile label="Member Since" labelKey="profile_label_member_since" value={formatDate(user.created_at)} />
              <InfoTile label="User ID" labelKey="profile_label_user_id" value={user.id} fullWidth />
            </dl>
          </article>

          <article className="rounded-[1.6rem] bg-white/90 p-6 shadow-[0_20px_45px_-35px_rgba(19,52,97,0.45)] ring-1 ring-white/70">
            <h2 className="text-2xl font-bold tracking-tight text-[#2f4c83]" data-i18n="profile_link_patient">Link Patient</h2>
            <p className="mt-1 text-sm text-[#5a7096]" data-i18n="profile_link_patient_desc">
              Enter a patient code to link records to your account.
            </p>

            <form action={linkPatientFromProfileAction} className="mt-5 space-y-4">
              <div>
                <label htmlFor="patient-type" className="mb-1 block text-sm font-semibold text-[#36507d]" data-i18n="profile_patient_type">
                  Patient Type
                </label>
                <select
                  id="patient-type"
                  name="patientType"
                  defaultValue="baby"
                  className="h-11 w-full rounded-lg border border-[#d2dce9] bg-white px-3 text-sm text-[#23395f]"
                >
                  <option value="baby" data-i18n="profile_option_baby">Baby</option>
                  <option value="elder" data-i18n="profile_option_elder">Elder</option>
                </select>
              </div>

              <div>
                <label htmlFor="patient-code" className="mb-1 block text-sm font-semibold text-[#36507d]" data-i18n="profile_patient_code">
                  Patient Code
                </label>
                <input
                  id="patient-code"
                  name="patientCode"
                  placeholder="B-XXXX or E-XXXX"
                  data-i18n-placeholder="profile_patient_code_placeholder"
                  className="h-11 w-full rounded-lg border border-[#d2dce9] bg-white px-3 text-sm text-[#23395f] placeholder:text-[#8191aa]"
                />
              </div>

              <button
                type="submit"
                className="inline-flex h-11 w-full items-center justify-center rounded-full bg-[#7bb2c1] px-5 text-sm font-semibold text-black transition hover:-translate-y-0.5 hover:bg-[#6ca2b4]"
                data-i18n="profile_button_link_patient"
              >
                Link Patient
              </button>
            </form>
          </article>
        </section>

        <section className="mt-7 grid gap-6 xl:grid-cols-2">
          <article className="rounded-[1.6rem] bg-white/90 p-6 shadow-[0_20px_45px_-35px_rgba(19,52,97,0.45)] ring-1 ring-white/70">
            <h2 className="text-2xl font-bold tracking-tight text-[#2f4c83]">Add Baby Patient</h2>
            <p className="mt-1 text-sm text-[#5a7096]">
              Create a baby profile and auto-link it to your account.
            </p>

            <form action={createBabyFromProfileAction} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="new-baby-name" className="mb-1 block text-sm font-semibold text-[#36507d]">
                    Name
                  </label>
                  <input
                    id="new-baby-name"
                    name="name"
                    required
                    className="h-11 w-full rounded-lg border border-[#d2dce9] bg-white px-3 text-sm text-[#23395f]"
                  />
                </div>
                <div>
                  <label htmlFor="new-baby-dob" className="mb-1 block text-sm font-semibold text-[#36507d]">
                    Date of Birth
                  </label>
                  <input
                    id="new-baby-dob"
                    type="date"
                    name="dateOfBirth"
                    className="h-11 w-full rounded-lg border border-[#d2dce9] bg-white px-3 text-sm text-[#23395f]"
                  />
                </div>
                <div>
                  <label htmlFor="new-baby-gender" className="mb-1 block text-sm font-semibold text-[#36507d]">
                    Gender
                  </label>
                  <select
                    id="new-baby-gender"
                    name="gender"
                    defaultValue=""
                    className="h-11 w-full rounded-lg border border-[#d2dce9] bg-white px-3 text-sm text-[#23395f]"
                  >
                    <option value="">Select</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="new-baby-weight" className="mb-1 block text-sm font-semibold text-[#36507d]">
                    Weight at Birth (kg)
                  </label>
                  <input
                    id="new-baby-weight"
                    type="number"
                    step="0.01"
                    name="weightAtBirth"
                    className="h-11 w-full rounded-lg border border-[#d2dce9] bg-white px-3 text-sm text-[#23395f]"
                  />
                </div>
                <div>
                  <label htmlFor="new-baby-length" className="mb-1 block text-sm font-semibold text-[#36507d]">
                    Length at Birth (cm)
                  </label>
                  <input
                    id="new-baby-length"
                    type="number"
                    step="0.01"
                    name="lengthAtBirth"
                    className="h-11 w-full rounded-lg border border-[#d2dce9] bg-white px-3 text-sm text-[#23395f]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="new-baby-head" className="mb-1 block text-sm font-semibold text-[#36507d]">
                    Head Circumference (cm)
                  </label>
                  <input
                    id="new-baby-head"
                    type="number"
                    step="0.01"
                    name="headCircumference"
                    className="h-11 w-full rounded-lg border border-[#d2dce9] bg-white px-3 text-sm text-[#23395f]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="new-baby-congenital" className="mb-1 block text-sm font-semibold text-[#36507d]">
                    Congenital Problems
                  </label>
                  <textarea
                    id="new-baby-congenital"
                    name="congenitalProblems"
                    rows={3}
                    className="w-full rounded-lg border border-[#d2dce9] bg-white px-3 py-2 text-sm text-[#23395f]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex h-11 w-full items-center justify-center rounded-full bg-[#f2a5b8] px-5 text-sm font-semibold text-[#21406f] transition hover:bg-[#ec96ac]"
              >
                Create Baby and Open Profile
              </button>
            </form>
          </article>

          <article className="rounded-[1.6rem] bg-white/90 p-6 shadow-[0_20px_45px_-35px_rgba(19,52,97,0.45)] ring-1 ring-white/70">
            <h2 className="text-2xl font-bold tracking-tight text-[#2f4c83]">Add Elder Patient</h2>
            <p className="mt-1 text-sm text-[#5a7096]">
              Create an elder profile and auto-link it to your account.
            </p>

            <form action={createElderFromProfileAction} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="new-elder-name" className="mb-1 block text-sm font-semibold text-[#36507d]">
                    Full Name
                  </label>
                  <input
                    id="new-elder-name"
                    name="fullName"
                    required
                    className="h-11 w-full rounded-lg border border-[#d2dce9] bg-white px-3 text-sm text-[#23395f]"
                  />
                </div>
                <div>
                  <label htmlFor="new-elder-age" className="mb-1 block text-sm font-semibold text-[#36507d]">
                    Age
                  </label>
                  <input
                    id="new-elder-age"
                    type="number"
                    name="age"
                    min={0}
                    className="h-11 w-full rounded-lg border border-[#d2dce9] bg-white px-3 text-sm text-[#23395f]"
                  />
                </div>
                <div>
                  <label htmlFor="new-elder-dob" className="mb-1 block text-sm font-semibold text-[#36507d]">
                    Date of Birth
                  </label>
                  <input
                    id="new-elder-dob"
                    type="date"
                    name="dateOfBirth"
                    className="h-11 w-full rounded-lg border border-[#d2dce9] bg-white px-3 text-sm text-[#23395f]"
                  />
                </div>
                <div>
                  <label htmlFor="new-elder-blood" className="mb-1 block text-sm font-semibold text-[#36507d]">
                    Blood Type
                  </label>
                  <input
                    id="new-elder-blood"
                    name="bloodType"
                    placeholder="A+, O-, ..."
                    className="h-11 w-full rounded-lg border border-[#d2dce9] bg-white px-3 text-sm text-[#23395f]"
                  />
                </div>
                <div>
                  <label htmlFor="new-elder-phone" className="mb-1 block text-sm font-semibold text-[#36507d]">
                    Phone Number
                  </label>
                  <input
                    id="new-elder-phone"
                    name="phoneNumber"
                    className="h-11 w-full rounded-lg border border-[#d2dce9] bg-white px-3 text-sm text-[#23395f]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="new-elder-address" className="mb-1 block text-sm font-semibold text-[#36507d]">
                    Home Address
                  </label>
                  <textarea
                    id="new-elder-address"
                    name="homeAddress"
                    rows={3}
                    className="w-full rounded-lg border border-[#d2dce9] bg-white px-3 py-2 text-sm text-[#23395f]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex h-11 w-full items-center justify-center rounded-full bg-[#8ecff1] px-5 text-sm font-semibold text-[#21406f] transition hover:bg-[#81c2e4]"
              >
                Create Elder and Open Profile
              </button>
            </form>
          </article>
        </section>

        <section className="mt-7 rounded-[1.6rem] bg-white/90 p-6 shadow-[0_20px_45px_-35px_rgba(19,52,97,0.45)] ring-1 ring-white/70">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-2xl font-bold tracking-tight text-[#2f4c83]" data-i18n="profile_linked_patients">Linked Patients</h2>
            <p className="text-sm font-semibold text-[#5a7096]">
              {linkedPatients.length} <span data-i18n="profile_linked_suffix">linked</span>
            </p>
          </div>

          {linkedPatients.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#cfd9e6] bg-[#f7fbff] px-5 py-10 text-center">
              <p className="text-lg font-semibold text-[#3a5788]" data-i18n="profile_empty_patients_title">No linked patients yet</p>
              <p className="mt-2 text-sm text-[#63779c]" data-i18n="profile_empty_patients_desc">
                Link an existing patient by code or create a new baby/elder profile above.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {linkedPatients.map((patient) => (
                <PatientLinkCard key={`${patient.patientType}-${patient.id}`} patient={patient} />
              ))}
            </div>
          )}
        </section>

        <ProfileAppointmentModal
          isOpen={activeModal === "new-appointment"}
          options={appointmentOptions}
          defaultSelection={defaultAppointmentSelection}
          errorMessage={
            errorCode === "schedule-appointment-failed" ? errorMessage : ""
          }
        />
      </main>
    </UserSiteScaffold>
  );
}

function PatientLinkCard({
  patient,
}: {
  patient: LinkedPatientCard;
}) {
  const isBaby = patient.patientType === "baby";

  return (
    <article className="overflow-hidden rounded-[20px] border border-[#e8eef7] bg-white shadow-[0_16px_34px_-28px_rgba(25,49,90,0.45)]">
      <header
        className={[
          "flex items-center justify-between gap-2 px-4 py-3",
          isBaby ? "bg-[#ffe2ea]" : "bg-[#e4ebff]",
        ].join(" ")}
      >
        <div className="flex min-w-0 items-center gap-2 text-sm font-semibold">
          <span
            className={[
              "inline-flex h-5 w-5 items-center justify-center rounded-full",
              isBaby ? "bg-[#f59cad] text-white" : "bg-[#85c7ee] text-white",
            ].join(" ")}
            aria-hidden="true"
          >
            {isBaby ? <BabyMiniIcon className="h-3 w-3" /> : <UserSolidIcon className="h-3 w-3" />}
          </span>
          <span className={isBaby ? "truncate text-[#ff6f9f]" : "truncate text-[#6f49e8]"}>
            <span data-i18n={isBaby ? "profile_baby_profile" : "profile_elder_profile"}>
              {isBaby ? "Baby Profile" : "Elder Profile"}
            </span>
          </span>
        </div>

        <span
          className={[
            "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold",
            isBaby ? "bg-[#f497aa] text-white" : "bg-[#86c1ea] text-white",
          ].join(" ")}
        >
          {patient.code}
        </span>
      </header>

      <div className="px-4 pb-4 pt-5 text-center">
        <div
          className={[
            "mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full text-white shadow-[0_14px_22px_-18px_rgba(80,110,170,0.8)]",
            isBaby ? "bg-[#f6a2b3]" : "bg-[#8ecff1]",
          ].join(" ")}
        >
          {isBaby ? <BabyIcon className="h-8 w-8" /> : <UserIcon className="h-8 w-8" />}
        </div>

        <h3 className="text-xl font-bold tracking-tight text-[#334d7b]">{patient.name}</h3>
        <p className="mt-1.5 text-xs font-medium tracking-[0.06em] text-[#7184a3]">{patient.meta}</p>

        <div className="mt-3 space-y-1.5 text-sm text-[#6c7e9d]">
          <p>
            <span className="font-semibold text-[#5f7192]" data-i18n="profile_linked_label">Linked:</span> {formatDate(patient.linkedAt)}
          </p>
          <p className="line-clamp-2">
            <span className="font-semibold text-[#5f7192]" data-i18n="profile_condition_label">Condition:</span> {patient.note}
          </p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <Link
            href={patient.profileHref}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#dfd4f4] px-3 text-sm font-semibold text-[#4b3b88] transition hover:bg-[#d4c7ef]"
          >
            <InfoIcon className="h-3.5 w-3.5" />
            <span data-i18n="profile_button_profile">Profile</span>
          </Link>
          <Link
            href={patient.appointmentHref}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#f5a2b5] px-3 text-sm font-semibold text-[#23406f] transition hover:bg-[#ef95aa]"
          >
            <CalendarIcon className="h-3.5 w-3.5" />
            <span data-i18n="profile_button_appointment">Appointment</span>
          </Link>
          <Link
            href={patient.monitoringHref}
            className="col-span-2 inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#8ecff1] px-3 text-sm font-semibold text-[#21406f] transition hover:bg-[#81c2e4]"
          >
            <MonitoringIcon className="h-3.5 w-3.5" />
            <span data-i18n="profile_button_monitoring">Monitoring Dashboard</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

function ProfileAppointmentModal({
  isOpen,
  options,
  defaultSelection,
  errorMessage,
}: {
  isOpen: boolean;
  options: Array<{ value: string; label: string }>;
  defaultSelection: string;
  errorMessage: string;
}) {
  if (!isOpen) {
    return null;
  }

  const hasPatients = options.length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-[#1c2942]/45 p-3 sm:p-5">
      <div
        className="flex max-h-[94vh] w-full max-w-2xl flex-col overflow-hidden rounded-[24px] border border-white/60 bg-white shadow-[0_30px_80px_-30px_rgba(16,46,90,0.45)]"
        role="dialog"
        aria-modal="true"
        aria-label="New Appointment"
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#e6edf7] bg-gradient-to-r from-[#ece0f4] to-[#f7dbe6] px-5 py-4 sm:px-6">
          <h2 className="text-xl font-bold tracking-tight text-[#334d7b] sm:text-2xl" data-i18n="profile_modal_new_appointment">
            New Appointment
          </h2>
          <Link
            href="/profile"
            aria-label="Close"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#f1f6fb] text-[#6f82a4] transition hover:bg-white hover:text-[#4f678d]"
          >
            <XIcon className="h-5 w-5" />
          </Link>
        </div>

        <form
          id="profile-appointment-form"
          action={scheduleAppointmentFromProfileAction}
          className="flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6"
        >
          {errorMessage ? (
            <div className="rounded-xl border border-[#f5d2da] bg-[#fff3f6] px-4 py-3 text-sm font-medium text-[#9b4154]">
              {errorMessage}
            </div>
          ) : null}

          <div>
            <label
              htmlFor="appointment-patient-selection"
              className="mb-1 block text-sm font-semibold text-[#36507d]"
              data-i18n="profile_modal_linked_patient"
            >
              Linked Patient
            </label>
            <select
              id="appointment-patient-selection"
              name="patientSelection"
              required
              defaultValue={defaultSelection}
              disabled={!hasPatients}
              className="h-11 w-full rounded-lg border border-[#d2dce9] bg-white px-3 text-sm text-[#23395f] disabled:cursor-not-allowed disabled:bg-[#f2f5fa]"
            >
              {hasPatients ? (
                options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))
              ) : (
                <option value="" data-i18n="profile_modal_no_linked_patients">No linked patients available</option>
              )}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="appointment-date"
                className="mb-1 block text-sm font-semibold text-[#36507d]"
                data-i18n="profile_modal_date"
              >
                Date
              </label>
              <input
                id="appointment-date"
                type="date"
                name="appointmentDate"
                required
                disabled={!hasPatients}
                className="h-11 w-full rounded-lg border border-[#d2dce9] bg-white px-3 text-sm text-[#23395f] disabled:cursor-not-allowed disabled:bg-[#f2f5fa]"
              />
            </div>
            <div>
              <label
                htmlFor="appointment-time"
                className="mb-1 block text-sm font-semibold text-[#36507d]"
                data-i18n="profile_modal_time"
              >
                Time
              </label>
              <input
                id="appointment-time"
                type="time"
                name="appointmentTime"
                required
                disabled={!hasPatients}
                className="h-11 w-full rounded-lg border border-[#d2dce9] bg-white px-3 text-sm text-[#23395f] disabled:cursor-not-allowed disabled:bg-[#f2f5fa]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="appointment-type"
              className="mb-1 block text-sm font-semibold text-[#36507d]"
              data-i18n="profile_modal_appointment_type"
            >
              Appointment Type
            </label>
            <input
              id="appointment-type"
              name="appointmentType"
              placeholder="Check-up"
              data-i18n-placeholder="profile_modal_appointment_type_placeholder"
              required
              disabled={!hasPatients}
              className="h-11 w-full rounded-lg border border-[#d2dce9] bg-white px-3 text-sm text-[#23395f] placeholder:text-[#8191aa] disabled:cursor-not-allowed disabled:bg-[#f2f5fa]"
            />
          </div>

          <div>
            <label
              htmlFor="appointment-notes"
              className="mb-1 block text-sm font-semibold text-[#36507d]"
              data-i18n="profile_modal_notes"
            >
              Notes
            </label>
            <textarea
              id="appointment-notes"
              name="notes"
              rows={4}
              disabled={!hasPatients}
              className="w-full rounded-lg border border-[#d2dce9] bg-white px-3 py-2 text-sm text-[#23395f] placeholder:text-[#8191aa] disabled:cursor-not-allowed disabled:bg-[#f2f5fa]"
              placeholder="Optional notes..."
              data-i18n-placeholder="profile_modal_notes_placeholder"
            />
          </div>
        </form>

        <div className="flex flex-col-reverse justify-end gap-3 border-t border-[#e6edf7] bg-white px-5 py-4 sm:flex-row sm:px-6">
          <Link
            href="/profile"
            className="inline-flex h-11 items-center justify-center rounded-xl bg-[#dfd4f4] px-5 text-sm font-semibold text-[#4b3b88] transition hover:bg-[#d4c7ef]"
            data-i18n="profile_modal_cancel"
          >
            Cancel
          </Link>
          <button
            type="submit"
            form="profile-appointment-form"
            disabled={!hasPatients}
            className="inline-flex h-11 items-center justify-center rounded-xl bg-[#f2a5b8] px-5 text-sm font-semibold text-[#21406f] transition hover:bg-[#ec96ac] disabled:cursor-not-allowed disabled:bg-[#f1d8de] disabled:text-[#7f7480]"
            data-i18n="profile_modal_schedule"
          >
            Schedule Appointment
          </button>
        </div>
      </div>
    </div>
  );
}

function XIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

function InfoIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm0 4a1.25 1.25 0 1 1-1.25 1.25A1.25 1.25 0 0 1 12 6Zm1.5 12h-3v-1.5h.75V11h-1V9.5h2.5v7h.75Z" />
    </svg>
  );
}

function CalendarIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M7 2h2v3H7V2Zm8 0h2v3h-2V2ZM4 5h16a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm0 6v9h16v-9H4Z" />
    </svg>
  );
}

function MonitoringIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 12h3l2.2-4 3.6 8 2.6-5H21" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z" />
    </svg>
  );
}

function UserIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 12a4.5 4.5 0 1 0-4.5-4.5A4.5 4.5 0 0 0 12 12Zm0 2c-4.14 0-7.5 2.69-7.5 6v1h15v-1c0-3.31-3.36-6-7.5-6Z" />
    </svg>
  );
}

function UserSolidIcon(props: SVGProps<SVGSVGElement>) {
  return <UserIcon {...props} />;
}

function BabyIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 4.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Zm-4.4 6.2a1.2 1.2 0 0 0-.78 2.27l2.58.88-.92 2.75-1.83 1.93a1.2 1.2 0 0 0 1.74 1.66l1.96-2.05a1.2 1.2 0 0 0 .26-.45l.43-1.3.76 1.5a1.2 1.2 0 0 0 .38.44l2.3 1.6a1.2 1.2 0 0 0 1.37-1.97l-2.02-1.4-1.14-2.23 2.45-1.01 1.56 1.5a1.2 1.2 0 1 0 1.67-1.72l-2.12-2.06a1.2 1.2 0 0 0-1.31-.25l-2.52 1.04-3.21-1.1a1.2 1.2 0 0 0-.39-.07Z" />
    </svg>
  );
}

function BabyMiniIcon(props: SVGProps<SVGSVGElement>) {
  return <BabyIcon {...props} />;
}

function InfoTile({
  label,
  labelKey,
  value,
  valueKey,
  fullWidth = false,
}: {
  label: string;
  labelKey?: string;
  value: string;
  valueKey?: string;
  fullWidth?: boolean;
}) {
  return (
    <div className={`rounded-xl bg-[#f7fbff] px-4 py-3 ${fullWidth ? "sm:col-span-2" : ""}`}>
      <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-[#6d82a8]">
        <span data-i18n={labelKey}>{label}</span>
      </dt>
      <dd className="mt-1 break-all text-sm font-semibold text-[#2f4b7f] sm:text-base">
        <span data-i18n={valueKey}>{value}</span>
      </dd>
    </div>
  );
}

