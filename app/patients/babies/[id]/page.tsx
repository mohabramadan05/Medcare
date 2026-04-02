import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { ReactNode, SVGProps } from "react";

import {
  addBabyAlertAction,
  addBabyGrowthAction,
  addBabyRoutineAction,
  addBabyVaccinationAction,
  upsertBabyParentsAction,
  updateBabyProfileAction,
} from "@/app/patients/babies/[id]/actions";
import LanguageSwitcher from "@/components/layout/LanguageSwitcher";
import { createClient } from "@/utils/supabase/server";

type BabyRow = {
  id: string;
  patient_code: string | null;
  name: string | null;
  date_of_birth: string | null;
  gender: string | null;
  congenital_problems: string | null;
  weight_at_birth: number | null;
  length_at_birth: number | null;
  head_circumference: number | null;
  created_at: string | null;
  updated_at: string | null;
};

type BabyParentsRow = {
  baby_id: string;
  mother_name: string | null;
  mother_email: string | null;
  mother_phone: string | null;
  mother_relationship: string | null;
  father_name: string | null;
  father_email: string | null;
  father_phone: string | null;
  father_relationship: string | null;
  created_at: string | null;
  updated_at: string | null;
};

type BabyGrowthRow = {
  id: string;
  baby_id: string;
  record_date: string | null;
  weight_kg: number | null;
  length_cm: number | null;
  created_at: string | null;
};

type BabyVaccinationRow = {
  id: string;
  baby_id: string;
  vaccine_name: string | null;
  vaccine_date: string | null;
  due_date: string | null;
  dose: string | null;
  status: string | null;
  notes: string | null;
  created_at: string | null;
  updated_at: string | null;
};

type BabyRoutineRow = {
  id: string;
  baby_id: string;
  activity_time: string | null;
  activity_type: string | null;
  details: string | null;
  created_at: string | null;
};

type BabyAlertRow = {
  id: string;
  baby_id: string;
  alert_time: string | null;
  detected_object: string | null;
  photo_path: string | null;
  created_at: string | null;
};

type ProfileRow = {
  role: string | null;
};

type BabyDetailsData = {
  baby: BabyRow;
  parents: BabyParentsRow | null;
  growth: BabyGrowthRow[];
  vaccinations: BabyVaccinationRow[];
  routine: BabyRoutineRow[];
  alerts: BabyAlertRow[];
};

type SaveNotice =
  | "profile-saved"
  | "parents-saved"
  | "growth-added"
  | "vaccination-added"
  | "routine-added"
  | "alert-added";
type PageError =
  | "update-baby-failed"
  | "update-parents-failed"
  | "add-growth-failed"
  | "add-vaccination-failed"
  | "add-routine-failed"
  | "add-alert-failed"
  | "invalid-baby";
type BabyDetailsModal = "add-growth" | "add-vaccination" | "add-routine" | "add-alert";

type BabyPageProps = {
  params: Promise<{ id: string }> | { id: string };
  searchParams?:
    | Promise<Record<string, string | string[] | undefined>>
    | Record<string, string | string[] | undefined>;
};

function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

function resolveNotice(value: string | string[] | undefined): SaveNotice | null {
  const raw = Array.isArray(value) ? value[0] : value;
  if (
    raw === "profile-saved" ||
    raw === "parents-saved" ||
    raw === "growth-added" ||
    raw === "vaccination-added" ||
    raw === "routine-added" ||
    raw === "alert-added"
  ) {
    return raw;
  }
  return null;
}

function resolveError(value: string | string[] | undefined): PageError | null {
  const raw = Array.isArray(value) ? value[0] : value;
  if (
    raw === "update-baby-failed" ||
    raw === "update-parents-failed" ||
    raw === "add-growth-failed" ||
    raw === "add-vaccination-failed" ||
    raw === "add-routine-failed" ||
    raw === "add-alert-failed" ||
    raw === "invalid-baby"
  ) {
    return raw;
  }
  return null;
}

function resolveModal(value: string | string[] | undefined): BabyDetailsModal | null {
  const raw = Array.isArray(value) ? value[0] : value;

  if (raw === "add-growth" || raw === "add-vaccination" || raw === "add-routine" || raw === "add-alert") {
    return raw;
  }

  return null;
}

function getNoticeMessage(notice: SaveNotice | null) {
  if (notice === "profile-saved") return "Baby profile updated successfully.";
  if (notice === "parents-saved") return "Parent/guardian information saved successfully.";
  if (notice === "growth-added") return "Growth record added successfully.";
  if (notice === "vaccination-added") return "Vaccination record added successfully.";
  if (notice === "routine-added") return "Routine record added successfully.";
  if (notice === "alert-added") return "Alert record added successfully.";
  return null;
}

function getErrorMessage(error: PageError | null) {
  if (error === "update-baby-failed") {
    return "Could not update the baby profile. Check required fields and try again.";
  }
  if (error === "update-parents-failed") {
    return "Could not save parent/guardian information. Please try again.";
  }
  if (error === "add-growth-failed") {
    return "Could not add the growth record. Provide a date and at least one measurement.";
  }
  if (error === "add-vaccination-failed") {
    return "Could not add the vaccination record. Check the required fields and enum values.";
  }
  if (error === "add-routine-failed") {
    return "Could not add the routine record. Check the activity type and time.";
  }
  if (error === "add-alert-failed") {
    return "Could not add the alert record. Check the alert time and detected object.";
  }
  if (error === "invalid-baby") {
    return "This baby profile was not found or you do not have access to it.";
  }
  return null;
}

function buildBabyDetailsPageHref(
  babyId: string,
  params?: {
    modal?: BabyDetailsModal | null;
    notice?: SaveNotice | null;
    error?: PageError | null;
  },
) {
  const query = new URLSearchParams();

  if (params?.modal) {
    query.set("modal", params.modal);
  }
  if (params?.notice) {
    query.set("notice", params.notice);
  }
  if (params?.error) {
    query.set("error", params.error);
  }

  const encoded = query.toString();
  return encoded
    ? `/patients/babies/${babyId}?${encoded}`
    : `/patients/babies/${babyId}`;
}

function formatDate(value: string | null | undefined) {
  if (!value) return "-";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString("en-CA");
}

function formatDateTime(value: string | null | undefined) {
  if (!value) return "-";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleString("en-GB", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function formatNumber(value: number | null | undefined, suffix?: string) {
  if (value === null || value === undefined) return "-";
  return suffix ? `${value} ${suffix}` : String(value);
}

function getAgeLabelFromDob(dateOfBirth: string | null) {
  if (!dateOfBirth) return "Age unavailable";

  const dob = new Date(dateOfBirth);
  if (Number.isNaN(dob.getTime())) return "Age unavailable";

  const now = new Date();
  const totalMonths =
    (now.getFullYear() - dob.getFullYear()) * 12 +
    (now.getMonth() - dob.getMonth()) -
    (now.getDate() < dob.getDate() ? 1 : 0);

  const months = Math.max(totalMonths, 0);
  if (months < 24) {
    return `${months} month${months === 1 ? "" : "s"}`;
  }

  const years = Math.floor(months / 12);
  return `${years} year${years === 1 ? "" : "s"}`;
}

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/auth");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    console.error("Baby details profile query failed:", profileError.message);
  }

  const typedProfile = (profile as ProfileRow | null) ?? null;
  if (typedProfile?.role && typedProfile.role !== "user") {
    redirect("/auth");
  }

  return { supabase, user };
}

async function loadBabyDetailsData(babyId: string): Promise<BabyDetailsData> {
  const { supabase } = await requireUser();

  const [babyRes, parentsRes, growthRes, vaccinationsRes, routineRes, alertsRes] = await Promise.all([
    supabase
      .from("babies")
      .select(
        "id, patient_code, name, date_of_birth, gender, congenital_problems, weight_at_birth, length_at_birth, head_circumference, created_at, updated_at",
      )
      .eq("id", babyId)
      .maybeSingle(),
    supabase
      .from("baby_parents")
      .select(
        "baby_id, mother_name, mother_email, mother_phone, mother_relationship, father_name, father_email, father_phone, father_relationship, created_at, updated_at",
      )
      .eq("baby_id", babyId)
      .maybeSingle(),
    supabase
      .from("baby_growth")
      .select("id, baby_id, record_date, weight_kg, length_cm, created_at")
      .eq("baby_id", babyId)
      .order("record_date", { ascending: false })
      .limit(20),
    supabase
      .from("baby_vaccinations")
      .select("id, baby_id, vaccine_name, vaccine_date, due_date, dose, status, notes, created_at, updated_at")
      .eq("baby_id", babyId)
      .order("created_at", { ascending: false })
      .limit(20),
    supabase
      .from("baby_routine")
      .select("id, baby_id, activity_time, activity_type, details, created_at")
      .eq("baby_id", babyId)
      .order("activity_time", { ascending: false })
      .limit(20),
    supabase
      .from("baby_alerts")
      .select("id, baby_id, alert_time, detected_object, photo_path, created_at")
      .eq("baby_id", babyId)
      .order("alert_time", { ascending: false })
      .limit(20),
  ]);

  if (babyRes.error) {
    console.error("Baby details query failed:", babyRes.error.message);
  }

  const baby = (babyRes.data as BabyRow | null) ?? null;
  if (!baby) {
    notFound();
  }

  if (parentsRes.error) {
    console.error("Baby parents query failed:", parentsRes.error.message);
  }
  if (growthRes.error) {
    console.error("Baby growth query failed:", growthRes.error.message);
  }
  if (vaccinationsRes.error) {
    console.error("Baby vaccinations query failed:", vaccinationsRes.error.message);
  }
  if (routineRes.error) {
    console.error("Baby routine query failed:", routineRes.error.message);
  }
  if (alertsRes.error) {
    console.error("Baby alerts query failed:", alertsRes.error.message);
  }

  return {
    baby,
    parents: (parentsRes.data as BabyParentsRow | null) ?? null,
    growth: ((growthRes.data as BabyGrowthRow[] | null) ?? []).filter(Boolean),
    vaccinations: ((vaccinationsRes.data as BabyVaccinationRow[] | null) ?? []).filter(Boolean),
    routine: ((routineRes.data as BabyRoutineRow[] | null) ?? []).filter(Boolean),
    alerts: ((alertsRes.data as BabyAlertRow[] | null) ?? []).filter(Boolean),
  };
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-semibold text-[#2d446e]">
        {label}
        {required ? " *" : ""}
      </span>
      {children}
    </label>
  );
}

function SectionCard({
  title,
  subtitle,
  headerAction,
  children,
}: {
  title: string;
  subtitle?: string;
  headerAction?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-[22px] bg-white/95 shadow-[0_22px_50px_-34px_rgba(19,52,97,0.35)] ring-1 ring-white/70">
      <div className="border-b border-[#e6edf7] bg-gradient-to-r from-[#eef2fb] to-[#fbf2f8] px-5 py-4 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[#364f7d] sm:text-xl">{title}</h2>
            {subtitle ? <p className="mt-1 text-sm text-[#7286a8]">{subtitle}</p> : null}
          </div>
          {headerAction ? <div className="shrink-0">{headerAction}</div> : null}
        </div>
      </div>
      <div className="px-5 py-5 sm:px-6">{children}</div>
    </section>
  );
}

function EmptyRows({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-dashed border-[#d6e1ef] bg-[#f8fbff] px-4 py-6 text-sm text-[#6880a4]">
      {message}
    </div>
  );
}

function TableWrap({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-[#e6edf7]">
      <table className="min-w-full divide-y divide-[#e6edf7] text-left text-sm">
        {children}
      </table>
    </div>
  );
}

function THead({ columns }: { columns: string[] }) {
  return (
    <thead className="bg-[#f7faff] text-xs uppercase tracking-[0.08em] text-[#7187aa]">
      <tr>
        {columns.map((column) => (
          <th key={column} className="px-3 py-2.5 font-semibold">
            {column}
          </th>
        ))}
      </tr>
    </thead>
  );
}

const modalInputClass =
  "h-11 w-full rounded-xl border border-[#d7e2ef] bg-white px-3 text-sm text-[#2a3b5f] outline-none transition placeholder:text-[#8ea0ba] focus:border-[#a9c9eb] focus:ring-4 focus:ring-[#a9c9eb]/20";
const modalTextAreaClass =
  "min-h-28 w-full rounded-xl border border-[#d7e2ef] bg-white px-3 py-2.5 text-sm text-[#2a3b5f] outline-none transition placeholder:text-[#8ea0ba] focus:border-[#a9c9eb] focus:ring-4 focus:ring-[#a9c9eb]/20";
const modalSelectClass = `${modalInputClass} pr-10`;

const babyVaccinationStatusOptions = ["scheduled", "completed", "overdue", "missed"] as const;
const babyRoutineActivityTypeOptions = [
  "feeding",
  "sleep",
  "medicine",
  "diaper",
  "bath",
  "play",
  "other",
] as const;

function BabyAddTableModal({
  babyId,
  modal,
  closeHref,
  errorMessage,
}: {
  babyId: string;
  modal: BabyDetailsModal | null;
  closeHref: string;
  errorMessage: string | null;
}) {
  if (!modal) {
    return null;
  }

  const modalContent =
    modal === "add-growth" ? (
      <BabyModalShell
        title="Add Growth Record"
        closeHref={closeHref}
        formId="add-baby-growth-form"
        submitLabel="Add Growth Record"
      >
        <form id="add-baby-growth-form" action={addBabyGrowthAction} className="space-y-4">
          <input type="hidden" name="babyId" value={babyId} />
          {errorMessage ? <ModalErrorBanner message={errorMessage} /> : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Record Date" required>
              <input type="date" name="recordDate" className={modalInputClass} required />
            </Field>
            <Field label="Weight (kg)">
              <input type="number" step="0.01" name="weightKg" className={modalInputClass} placeholder="7.2" />
            </Field>
            <Field label="Length (cm)">
              <input type="number" step="0.01" name="lengthCm" className={modalInputClass} placeholder="68" />
            </Field>
          </div>
          <p className="text-xs text-[#6f84a8]">
            Add at least one measurement (weight or length).
          </p>
        </form>
      </BabyModalShell>
    ) : modal === "add-vaccination" ? (
      <BabyModalShell
        title="Add Vaccination Record"
        closeHref={closeHref}
        formId="add-baby-vaccination-form"
        submitLabel="Add Vaccination"
      >
        <form id="add-baby-vaccination-form" action={addBabyVaccinationAction} className="space-y-4">
          <input type="hidden" name="babyId" value={babyId} />
          {errorMessage ? <ModalErrorBanner message={errorMessage} /> : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Vaccine Name" required>
              <input name="vaccineName" className={modalInputClass} placeholder="MMR" required />
            </Field>
            <Field label="Dose">
              <input name="dose" className={modalInputClass} placeholder="Dose 1" />
            </Field>
            <Field label="Vaccine Date">
              <input type="date" name="vaccineDate" className={modalInputClass} />
            </Field>
            <Field label="Due Date">
              <input type="date" name="dueDate" className={modalInputClass} />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Status (baby_vaccinations.status enum)">
                <select
                  name="status"
                  className={modalSelectClass}
                  defaultValue="scheduled"
                >
                  {babyVaccinationStatusOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </div>
          <Field label="Notes">
            <textarea name="notes" className={modalTextAreaClass} placeholder="Optional notes..." />
          </Field>
        </form>
      </BabyModalShell>
    ) : modal === "add-routine" ? (
      <BabyModalShell
        title="Add Routine Record"
        closeHref={closeHref}
        formId="add-baby-routine-form"
        submitLabel="Add Routine"
      >
        <form id="add-baby-routine-form" action={addBabyRoutineAction} className="space-y-4">
          <input type="hidden" name="babyId" value={babyId} />
          {errorMessage ? <ModalErrorBanner message={errorMessage} /> : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Activity Time" required>
              <input type="datetime-local" name="activityTime" className={modalInputClass} required />
            </Field>
            <Field label="Activity Type" required>
              <select
                name="activityType"
                className={modalSelectClass}
                defaultValue="feeding"
                required
              >
                {babyRoutineActivityTypeOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Details">
            <textarea name="details" className={modalTextAreaClass} placeholder="Feeding, sleeping, medication..." />
          </Field>
        </form>
      </BabyModalShell>
    ) : (
      <BabyModalShell
        title="Add Alert Record"
        closeHref={closeHref}
        formId="add-baby-alert-form"
        submitLabel="Add Alert"
      >
        <form id="add-baby-alert-form" action={addBabyAlertAction} className="space-y-4">
          <input type="hidden" name="babyId" value={babyId} />
          {errorMessage ? <ModalErrorBanner message={errorMessage} /> : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Alert Time" required>
              <input type="datetime-local" name="alertTime" className={modalInputClass} required />
            </Field>
            <Field label="Detected Object" required>
              <input
                name="detectedObject"
                className={modalInputClass}
                placeholder="Fever / Fall / Cry detection..."
                required
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Photo Path (Storage path)">
                <input
                  name="photoPath"
                  className={modalInputClass}
                  placeholder="alerts/baby-123/photo.jpg"
                />
              </Field>
            </div>
          </div>
        </form>
      </BabyModalShell>
    );

  return modalContent;
}

function BabyModalShell({
  title,
  closeHref,
  formId,
  submitLabel,
  children,
}: {
  title: string;
  closeHref: string;
  formId: string;
  submitLabel: string;
  children: ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-[#1c2942]/45 p-3 sm:p-5">
      <div
        className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-[24px] border border-white/60 bg-white shadow-[0_30px_80px_-30px_rgba(16,46,90,0.45)]"
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#e6edf7] bg-gradient-to-r from-[#ece0f4] to-[#f7dbe6] px-5 py-4 sm:px-6">
          <h2 className="text-xl font-bold tracking-tight text-[#334d7b] sm:text-2xl">{title}</h2>
          <Link
            href={closeHref}
            aria-label="Close"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#f1f6fb] text-[#6f82a4] transition hover:bg-white hover:text-[#4f678d]"
          >
            <CloseIcon className="h-5 w-5" />
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>

        <div className="flex flex-col-reverse justify-end gap-3 border-t border-[#e6edf7] bg-white px-5 py-4 sm:flex-row sm:px-6">
          <Link
            href={closeHref}
            className="inline-flex h-11 items-center justify-center rounded-xl bg-[#dfd4f4] px-5 text-sm font-semibold text-[#4b3b88] transition hover:bg-[#d4c7ef]"
          >
            Cancel
          </Link>
          <button
            type="submit"
            form={formId}
            className="inline-flex h-11 items-center justify-center rounded-xl bg-[#f2a5b8] px-5 text-sm font-semibold text-[#21406f] transition hover:bg-[#ec96ac]"
          >
            {submitLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

function ModalErrorBanner({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-[#f5d2da] bg-[#fff3f6] px-4 py-3 text-sm font-medium text-[#9b4154]">
      {message}
    </div>
  );
}

export default async function BabyDetailsPage({ params, searchParams }: BabyPageProps) {
  const resolvedParams = await params;
  const resolvedSearchParams = (await searchParams) ?? {};
  const babyId = resolvedParams.id;

  const noticeMessage = getNoticeMessage(resolveNotice(resolvedSearchParams.notice));
  const errorMessage = getErrorMessage(resolveError(resolvedSearchParams.error));
  const activeModal = resolveModal(resolvedSearchParams.modal);
  const data = await loadBabyDetailsData(babyId);

  const baby = data.baby;
  const babyName = baby.name?.trim() || "Unnamed Baby";
  const patientCode = baby.patient_code ?? "B-----";
  const ageLabel = getAgeLabelFromDob(baby.date_of_birth);
  const genderLabel = baby.gender?.trim() || "Unknown";
  const closeModalHref = buildBabyDetailsPageHref(baby.id);

  return (
    <main className="min-h-screen bg-[#cfeefe] px-4 py-6 text-[#2b426a] sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-5">
        <header className="rounded-[24px] bg-white/95 p-5 shadow-[0_22px_50px_-34px_rgba(19,52,97,0.35)] ring-1 ring-white/70 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[#6f84a8]">
                <Link href="/profile" className="hover:text-[#36507d]">
                  Linked Patients
                </Link>
                <span>/</span>
                <span className="text-[#36507d]">Baby Details</span>
              </div>
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#364f7d] sm:text-3xl">
                {babyName}
              </h1>
              <p className="mt-1 text-sm text-[#6f84a8] sm:text-base">
                {patientCode} | {ageLabel} | {genderLabel}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <LanguageSwitcher compact />
              <Link
                href={`/profile?modal=new-appointment&prefillPatient=baby:${baby.id}`}
                scroll={false}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#f2a5b8] px-4 text-sm font-semibold text-[#21406f] transition hover:bg-[#ec96ac]"
              >
                <CalendarMiniIcon className="h-4 w-4" />
                Book Appointment
              </Link>
              <Link
                href="/profile"
                className="inline-flex h-11 items-center justify-center rounded-xl bg-[#dfd4f4] px-4 text-sm font-semibold text-[#4b3b88] transition hover:bg-[#d4c7ef]"
              >
                Back to Profile
              </Link>
            </div>
          </div>
        </header>

        {noticeMessage ? (
          <div className="rounded-2xl border border-[#caebda] bg-[#eefbf4] px-4 py-3 text-sm font-medium text-[#2d6a4f]">
            {noticeMessage}
          </div>
        ) : null}

        {errorMessage && !activeModal ? (
          <div className="rounded-2xl border border-[#f5d2da] bg-[#fff3f6] px-4 py-3 text-sm font-medium text-[#9b4154]">
            {errorMessage}
          </div>
        ) : null}

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-5">
            <SectionCard title="Baby Profile" subtitle="Edit the main `babies` table fields.">
              <form action={updateBabyProfileAction} className="space-y-5">
                <input type="hidden" name="babyId" value={baby.id} />

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Patient Code">
                    <input
                      value={patientCode}
                      readOnly
                      className="h-11 w-full rounded-xl border border-[#d7e2ef] bg-[#f7faff] px-3 text-sm text-[#607598]"
                    />
                  </Field>

                  <Field label="Name" required>
                    <input
                      name="name"
                      defaultValue={baby.name ?? ""}
                      required
                      className="h-11 w-full rounded-xl border border-[#d7e2ef] bg-white px-3 text-sm text-[#2a3b5f] outline-none transition focus:border-[#a9c9eb] focus:ring-4 focus:ring-[#a9c9eb]/20"
                    />
                  </Field>

                  <Field label="Date of Birth" required>
                    <input
                      type="date"
                      name="dateOfBirth"
                      defaultValue={baby.date_of_birth ?? ""}
                      required
                      className="h-11 w-full rounded-xl border border-[#d7e2ef] bg-white px-3 text-sm text-[#2a3b5f] outline-none transition focus:border-[#a9c9eb] focus:ring-4 focus:ring-[#a9c9eb]/20"
                    />
                  </Field>

                  <Field label="Gender">
                    <select
                      name="gender"
                      defaultValue={baby.gender ?? ""}
                      className="h-11 w-full rounded-xl border border-[#d7e2ef] bg-white px-3 text-sm text-[#2a3b5f] outline-none transition focus:border-[#a9c9eb] focus:ring-4 focus:ring-[#a9c9eb]/20"
                    >
                      <option value="">Select gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </Field>

                  <Field label="Weight at Birth (kg)">
                    <input
                      type="number"
                      step="0.01"
                      name="weightAtBirth"
                      defaultValue={baby.weight_at_birth ?? ""}
                      className="h-11 w-full rounded-xl border border-[#d7e2ef] bg-white px-3 text-sm text-[#2a3b5f] outline-none transition focus:border-[#a9c9eb] focus:ring-4 focus:ring-[#a9c9eb]/20"
                    />
                  </Field>

                  <Field label="Length at Birth (cm)">
                    <input
                      type="number"
                      step="0.01"
                      name="lengthAtBirth"
                      defaultValue={baby.length_at_birth ?? ""}
                      className="h-11 w-full rounded-xl border border-[#d7e2ef] bg-white px-3 text-sm text-[#2a3b5f] outline-none transition focus:border-[#a9c9eb] focus:ring-4 focus:ring-[#a9c9eb]/20"
                    />
                  </Field>

                  <Field label="Head Circumference (cm)">
                    <input
                      type="number"
                      step="0.01"
                      name="headCircumference"
                      defaultValue={baby.head_circumference ?? ""}
                      className="h-11 w-full rounded-xl border border-[#d7e2ef] bg-white px-3 text-sm text-[#2a3b5f] outline-none transition focus:border-[#a9c9eb] focus:ring-4 focus:ring-[#a9c9eb]/20"
                    />
                  </Field>
                </div>

                <Field label="Congenital Problems">
                  <textarea
                    name="congenitalProblems"
                    defaultValue={baby.congenital_problems ?? ""}
                    className="min-h-28 w-full rounded-xl border border-[#d7e2ef] bg-white px-3 py-2.5 text-sm text-[#2a3b5f] outline-none transition focus:border-[#a9c9eb] focus:ring-4 focus:ring-[#a9c9eb]/20"
                    placeholder="Add notes about congenital problems or conditions"
                  />
                </Field>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex h-11 items-center justify-center rounded-xl bg-[#f2a5b8] px-5 text-sm font-semibold text-[#21406f] transition hover:bg-[#ec96ac]"
                  >
                    Save Baby Profile
                  </button>
                </div>
              </form>
            </SectionCard>

            <SectionCard title="Parents / Guardians" subtitle="Edit the `baby_parents` table for this baby.">
              <form action={upsertBabyParentsAction} className="space-y-5">
                <input type="hidden" name="babyId" value={baby.id} />

                <div className="grid gap-5 lg:grid-cols-2">
                  <div className="space-y-4 rounded-2xl border border-[#e6edf7] bg-[#fbfdff] p-4">
                    <h3 className="text-sm font-bold tracking-[0.08em] text-[#6a7b99]">MOTHER / GUARDIAN</h3>
                    <Field label="Name">
                      <input
                        name="motherName"
                        defaultValue={data.parents?.mother_name ?? ""}
                        className="h-11 w-full rounded-xl border border-[#d7e2ef] bg-white px-3 text-sm text-[#2a3b5f] outline-none transition focus:border-[#a9c9eb] focus:ring-4 focus:ring-[#a9c9eb]/20"
                      />
                    </Field>
                    <Field label="Email">
                      <input
                        type="email"
                        name="motherEmail"
                        defaultValue={data.parents?.mother_email ?? ""}
                        className="h-11 w-full rounded-xl border border-[#d7e2ef] bg-white px-3 text-sm text-[#2a3b5f] outline-none transition focus:border-[#a9c9eb] focus:ring-4 focus:ring-[#a9c9eb]/20"
                      />
                    </Field>
                    <Field label="Phone">
                      <input
                        name="motherPhone"
                        defaultValue={data.parents?.mother_phone ?? ""}
                        className="h-11 w-full rounded-xl border border-[#d7e2ef] bg-white px-3 text-sm text-[#2a3b5f] outline-none transition focus:border-[#a9c9eb] focus:ring-4 focus:ring-[#a9c9eb]/20"
                      />
                    </Field>
                    <Field label="Relationship">
                      <input
                        name="motherRelationship"
                        defaultValue={data.parents?.mother_relationship ?? ""}
                        placeholder="Mother, Aunt, Guardian..."
                        className="h-11 w-full rounded-xl border border-[#d7e2ef] bg-white px-3 text-sm text-[#2a3b5f] outline-none transition focus:border-[#a9c9eb] focus:ring-4 focus:ring-[#a9c9eb]/20"
                      />
                    </Field>
                  </div>

                  <div className="space-y-4 rounded-2xl border border-[#e6edf7] bg-[#fbfdff] p-4">
                    <h3 className="text-sm font-bold tracking-[0.08em] text-[#6a7b99]">FATHER / GUARDIAN</h3>
                    <Field label="Name">
                      <input
                        name="fatherName"
                        defaultValue={data.parents?.father_name ?? ""}
                        className="h-11 w-full rounded-xl border border-[#d7e2ef] bg-white px-3 text-sm text-[#2a3b5f] outline-none transition focus:border-[#a9c9eb] focus:ring-4 focus:ring-[#a9c9eb]/20"
                      />
                    </Field>
                    <Field label="Email">
                      <input
                        type="email"
                        name="fatherEmail"
                        defaultValue={data.parents?.father_email ?? ""}
                        className="h-11 w-full rounded-xl border border-[#d7e2ef] bg-white px-3 text-sm text-[#2a3b5f] outline-none transition focus:border-[#a9c9eb] focus:ring-4 focus:ring-[#a9c9eb]/20"
                      />
                    </Field>
                    <Field label="Phone">
                      <input
                        name="fatherPhone"
                        defaultValue={data.parents?.father_phone ?? ""}
                        className="h-11 w-full rounded-xl border border-[#d7e2ef] bg-white px-3 text-sm text-[#2a3b5f] outline-none transition focus:border-[#a9c9eb] focus:ring-4 focus:ring-[#a9c9eb]/20"
                      />
                    </Field>
                    <Field label="Relationship">
                      <input
                        name="fatherRelationship"
                        defaultValue={data.parents?.father_relationship ?? ""}
                        placeholder="Father, Uncle, Guardian..."
                        className="h-11 w-full rounded-xl border border-[#d7e2ef] bg-white px-3 text-sm text-[#2a3b5f] outline-none transition focus:border-[#a9c9eb] focus:ring-4 focus:ring-[#a9c9eb]/20"
                      />
                    </Field>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex h-11 items-center justify-center rounded-xl bg-[#dfd4f4] px-5 text-sm font-semibold text-[#4b3b88] transition hover:bg-[#d4c7ef]"
                  >
                    Save Parent Info
                  </button>
                </div>
              </form>
            </SectionCard>
          </div>

          <div className="space-y-5">
            <SectionCard title="Summary">
              <div className="space-y-3 text-sm text-[#5f7498]">
                <SummaryRow label="Patient Code" value={patientCode} />
                <SummaryRow label="Date of Birth" value={formatDate(baby.date_of_birth)} />
                <SummaryRow label="Gender" value={baby.gender ?? "-"} />
                <SummaryRow label="Weight at Birth" value={formatNumber(baby.weight_at_birth, "kg")} />
                <SummaryRow label="Length at Birth" value={formatNumber(baby.length_at_birth, "cm")} />
                <SummaryRow
                  label="Head Circumference"
                  value={formatNumber(baby.head_circumference, "cm")}
                />
                <SummaryRow label="Created At" value={formatDateTime(baby.created_at)} />
                <SummaryRow label="Updated At" value={formatDateTime(baby.updated_at)} />
              </div>
            </SectionCard>

            <SectionCard title="Access Code Sharing">
              <p className="text-sm leading-6 text-[#5f7498]">
                Keep <span className="font-semibold text-[#36507d]">{patientCode}</span> as the
                patient link code for linking and support.
              </p>
            </SectionCard>
          </div>
        </div>

        <div id="monitoring-dashboard" className="grid gap-5 xl:grid-cols-2">
          <SectionCard
            title="Baby Growth"
            subtitle="Records from `baby_growth`."
            headerAction={
              <Link
                href={buildBabyDetailsPageHref(baby.id, { modal: "add-growth" })}
                className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#efcade] px-3 text-xs font-semibold text-[#34507d] transition hover:bg-[#e8bfd6] sm:text-sm"
              >
                <PlusTinyIcon className="h-4 w-4" />
                Add Growth
              </Link>
            }
          >
            {data.growth.length === 0 ? (
              <EmptyRows message="No growth records yet for this baby." />
            ) : (
              <TableWrap>
                <THead columns={["Record Date", "Weight (kg)", "Length (cm)", "Created At"]} />
                <tbody className="divide-y divide-[#eef3fa] bg-white text-[#334d7b]">
                  {data.growth.map((row) => (
                    <tr key={row.id}>
                      <td className="px-3 py-2.5">{formatDate(row.record_date)}</td>
                      <td className="px-3 py-2.5">{formatNumber(row.weight_kg)}</td>
                      <td className="px-3 py-2.5">{formatNumber(row.length_cm)}</td>
                      <td className="px-3 py-2.5 text-[#6f84a8]">{formatDateTime(row.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </TableWrap>
            )}
          </SectionCard>

          <SectionCard
            title="Baby Vaccinations"
            subtitle="Records from `baby_vaccinations`."
            headerAction={
              <Link
                href={buildBabyDetailsPageHref(baby.id, { modal: "add-vaccination" })}
                className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#efcade] px-3 text-xs font-semibold text-[#34507d] transition hover:bg-[#e8bfd6] sm:text-sm"
              >
                <PlusTinyIcon className="h-4 w-4" />
                Add Vaccination
              </Link>
            }
          >
            {data.vaccinations.length === 0 ? (
              <EmptyRows message="No vaccination records yet for this baby." />
            ) : (
              <TableWrap>
                <THead columns={["Vaccine", "Dose", "Status", "Vaccine Date", "Due Date"]} />
                <tbody className="divide-y divide-[#eef3fa] bg-white text-[#334d7b]">
                  {data.vaccinations.map((row) => (
                    <tr key={row.id}>
                      <td className="px-3 py-2.5">{row.vaccine_name?.trim() || "-"}</td>
                      <td className="px-3 py-2.5">{row.dose?.trim() || "-"}</td>
                      <td className="px-3 py-2.5">
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2 py-0.5 text-xs font-semibold",
                            row.status?.toLowerCase() === "completed"
                              ? "bg-[#d6f5e0] text-[#29684d]"
                              : row.status?.toLowerCase() === "overdue"
                                ? "bg-[#ffe0e6] text-[#9b4154]"
                                : "bg-[#e9eef8] text-[#566b8f]",
                          )}
                        >
                          {row.status ?? "-"}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">{formatDate(row.vaccine_date)}</td>
                      <td className="px-3 py-2.5">{formatDate(row.due_date)}</td>
                    </tr>
                  ))}
                </tbody>
              </TableWrap>
            )}
          </SectionCard>
        </div>

        <div className="grid gap-5 xl:grid-cols-2">
          <SectionCard
            title="Baby Routine"
            subtitle="Recent items from `baby_routine`."
            headerAction={
              <Link
                href={buildBabyDetailsPageHref(baby.id, { modal: "add-routine" })}
                className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#efcade] px-3 text-xs font-semibold text-[#34507d] transition hover:bg-[#e8bfd6] sm:text-sm"
              >
                <PlusTinyIcon className="h-4 w-4" />
                Add Routine
              </Link>
            }
          >
            {data.routine.length === 0 ? (
              <EmptyRows message="No routine records yet for this baby." />
            ) : (
              <div className="space-y-3">
                {data.routine.map((row) => (
                  <div
                    key={row.id}
                    className="rounded-xl border border-[#e6edf7] bg-[#fbfdff] p-4 shadow-[0_12px_24px_-22px_rgba(18,47,92,0.35)]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-bold uppercase tracking-[0.08em] text-[#476287]">
                        {row.activity_type ?? "Routine Activity"}
                      </p>
                      <p className="text-xs font-semibold text-[#7a8fae]">
                        {formatDateTime(row.activity_time)}
                      </p>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-[#5f7498]">
                      {row.details?.trim() || "No details provided."}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          <SectionCard
            title="Baby Alerts"
            subtitle="Recent items from `baby_alerts`."
            headerAction={
              <Link
                href={buildBabyDetailsPageHref(baby.id, { modal: "add-alert" })}
                className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#efcade] px-3 text-xs font-semibold text-[#34507d] transition hover:bg-[#e8bfd6] sm:text-sm"
              >
                <PlusTinyIcon className="h-4 w-4" />
                Add Alert
              </Link>
            }
          >
            {data.alerts.length === 0 ? (
              <EmptyRows message="No alert records yet for this baby." />
            ) : (
              <div className="space-y-3">
                {data.alerts.map((row) => (
                  <div
                    key={row.id}
                    className="rounded-xl border border-[#e6edf7] bg-[#fff9fb] p-4 shadow-[0_12px_24px_-22px_rgba(18,47,92,0.35)]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-bold tracking-tight text-[#36507d]">
                        {row.detected_object?.trim() || "Detected Object"}
                      </p>
                      <p className="text-xs font-semibold text-[#7a8fae]">
                        {formatDateTime(row.alert_time)}
                      </p>
                    </div>
                    <p className="mt-2 text-sm text-[#5f7498]">
                      Photo Path:{" "}
                      {row.photo_path ? (
                        <span className="font-medium text-[#36507d]">{row.photo_path}</span>
                      ) : (
                        "-"
                      )}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </div>
      </div>

      <BabyAddTableModal
        babyId={baby.id}
        modal={activeModal}
        closeHref={closeModalHref}
        errorMessage={errorMessage}
      />
    </main>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-[#edf2fa] pb-2 last:border-b-0 last:pb-0">
      <span className="font-medium text-[#6f84a8]">{label}</span>
      <span className="text-right font-semibold text-[#36507d]">{value}</span>
    </div>
  );
}

function CloseIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

function PlusTinyIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14M5 12h14" />
    </svg>
  );
}

function CalendarMiniIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M7 2h2v3H7V2Zm8 0h2v3h-2V2ZM4 5h16a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm0 6v9h16v-9H4Z" />
    </svg>
  );
}








