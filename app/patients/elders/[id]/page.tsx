import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { ReactNode, SVGProps } from "react";

import {
  addElderAlertAction,
  addElderHealthRecordAction,
  addElderMedicalInfoAction,
  addElderMedicationAction,
  addElderSafetyInfoAction,
  addElderVitalsAction,
  updateElderProfileAction,
} from "@/app/patients/elders/[id]/actions";
import LanguageSwitcher from "@/components/layout/LanguageSwitcher";
import { createClient } from "@/utils/supabase/server";

type ElderRow = {
  id: string;
  patient_code: string | null;
  full_name: string | null;
  age: number | null;
  date_of_birth: string | null;
  blood_type: string | null;
  phone_number: string | null;
  home_address: string | null;
  created_at: string | null;
  updated_at: string | null;
};

type ProfileRow = {
  role: string | null;
};

type GenericTableRow = Record<string, unknown>;

type ElderRelatedSection = {
  tableName: string;
  title: string;
  subtitle: string;
  rows: GenericTableRow[];
};

type ElderDetailsPageProps = {
  params: Promise<{ id: string }> | { id: string };
  searchParams?:
    | Promise<Record<string, string | string[] | undefined>>
    | Record<string, string | string[] | undefined>;
};

type ElderDetailsModal =
  | "add-medical-info"
  | "add-vitals"
  | "add-health-record"
  | "add-medication"
  | "add-alert"
  | "add-safety-info";

type ElderDetailsNotice =
  | "profile-saved"
  | "medical-info-added"
  | "vitals-added"
  | "health-record-added"
  | "medication-added"
  | "alert-added"
  | "safety-info-added";

type ElderDetailsError =
  | "update-elder-failed"
  | "add-medical-info-failed"
  | "add-vitals-failed"
  | "add-health-record-failed"
  | "add-medication-failed"
  | "add-alert-failed"
  | "add-safety-info-failed"
  | "invalid-elder";

const elderRelatedTables: Array<{ tableName: string; title: string; subtitle: string }> = [
  {
    tableName: "elder_medical_info",
    title: "Medical Info",
    subtitle: "Rows from `elder_medical_info`.",
  },
  {
    tableName: "elder_vitals",
    title: "Vitals",
    subtitle: "Rows from `elder_vitals`.",
  },
  {
    tableName: "elder_health_records",
    title: "Health Records",
    subtitle: "Rows from `elder_health_records`.",
  },
  {
    tableName: "elder_medications",
    title: "Medications",
    subtitle: "Rows from `elder_medications`.",
  },
  {
    tableName: "elder_alerts",
    title: "Alerts",
    subtitle: "Rows from `elder_alerts`.",
  },
  {
    tableName: "elder_safety_info",
    title: "Safety Info",
    subtitle: "Rows from `elder_safety_info`.",
  },
];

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

function formatCellValue(value: unknown): string {
  if (value === null || value === undefined) return "-";

  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : "-";
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

function humanizeKey(key: string) {
  return key
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

function resolveModal(value: string | string[] | undefined): ElderDetailsModal | null {
  const raw = Array.isArray(value) ? value[0] : value;

  if (
    raw === "add-medical-info" ||
    raw === "add-vitals" ||
    raw === "add-health-record" ||
    raw === "add-medication" ||
    raw === "add-alert" ||
    raw === "add-safety-info"
  ) {
    return raw;
  }

  return null;
}

function resolveNotice(value: string | string[] | undefined): ElderDetailsNotice | null {
  const raw = Array.isArray(value) ? value[0] : value;

  if (
    raw === "profile-saved" ||
    raw === "medical-info-added" ||
    raw === "vitals-added" ||
    raw === "health-record-added" ||
    raw === "medication-added" ||
    raw === "alert-added" ||
    raw === "safety-info-added"
  ) {
    return raw;
  }

  return null;
}

function resolveError(value: string | string[] | undefined): ElderDetailsError | null {
  const raw = Array.isArray(value) ? value[0] : value;

  if (
    raw === "update-elder-failed" ||
    raw === "add-medical-info-failed" ||
    raw === "add-vitals-failed" ||
    raw === "add-health-record-failed" ||
    raw === "add-medication-failed" ||
    raw === "add-alert-failed" ||
    raw === "add-safety-info-failed" ||
    raw === "invalid-elder"
  ) {
    return raw;
  }

  return null;
}

function getNoticeMessage(notice: ElderDetailsNotice | null) {
  if (notice === "profile-saved") return "Elder profile updated successfully.";
  if (notice === "medical-info-added") return "Medical info record added successfully.";
  if (notice === "vitals-added") return "Vitals record added successfully.";
  if (notice === "health-record-added") return "Health record added successfully.";
  if (notice === "medication-added") return "Medication record added successfully.";
  if (notice === "alert-added") return "Alert record added successfully.";
  if (notice === "safety-info-added") return "Safety info record added successfully.";
  return null;
}

function getErrorMessage(error: ElderDetailsError | null) {
  if (error === "update-elder-failed") return "Could not update elder profile.";
  if (error === "add-medical-info-failed") return "Could not add medical info record.";
  if (error === "add-vitals-failed") return "Could not add vitals record.";
  if (error === "add-health-record-failed") return "Could not add health record.";
  if (error === "add-medication-failed") return "Could not add medication record.";
  if (error === "add-alert-failed") return "Could not add alert record.";
  if (error === "add-safety-info-failed") return "Could not add safety info record.";
  if (error === "invalid-elder") return "Elder was not found or access was denied.";
  return null;
}

function getAddModalTitle(modal: ElderDetailsModal | null) {
  if (modal === "add-medical-info") return "Add Medical Info";
  if (modal === "add-vitals") return "Add Vitals";
  if (modal === "add-health-record") return "Add Health Record";
  if (modal === "add-medication") return "Add Medication";
  if (modal === "add-alert") return "Add Alert";
  if (modal === "add-safety-info") return "Add Safety Info";
  return "Add Record";
}

function buildElderDetailsHref(
  elderId: string,
  params?: {
    modal?: ElderDetailsModal | null;
    notice?: ElderDetailsNotice | null;
    error?: ElderDetailsError | null;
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
    ? `/patients/elders/${elderId}?${encoded}`
    : `/patients/elders/${elderId}`;
}

function getModalForTable(tableName: string): ElderDetailsModal | null {
  if (tableName === "elder_medical_info") return "add-medical-info";
  if (tableName === "elder_vitals") return "add-vitals";
  if (tableName === "elder_health_records") return "add-health-record";
  if (tableName === "elder_medications") return "add-medication";
  if (tableName === "elder_alerts") return "add-alert";
  if (tableName === "elder_safety_info") return "add-safety-info";
  return null;
}

function getAddButtonLabel(tableName: string) {
  if (tableName === "elder_medical_info") return "Add Medical Info";
  if (tableName === "elder_vitals") return "Add Vitals";
  if (tableName === "elder_health_records") return "Add Health Record";
  if (tableName === "elder_medications") return "Add Medication";
  if (tableName === "elder_alerts") return "Add Alert";
  if (tableName === "elder_safety_info") return "Add Safety Info";
  return "Add Record";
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

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  const typedProfile = (profile as ProfileRow | null) ?? null;
  if (typedProfile?.role && typedProfile.role !== "user") {
    redirect("/auth");
  }

  return { supabase };
}

async function loadRelatedRows(
  supabase: Awaited<ReturnType<typeof createClient>>,
  tableName: string,
  elderId: string,
): Promise<GenericTableRow[]> {
  try {
    const { data, error } = await supabase
      .from(tableName)
      .select("*")
      .eq("elder_id", elderId)
      .limit(20);

    if (error) {
      console.error(`${tableName} query failed:`, error.message);
      return [];
    }

    return ((data as GenericTableRow[] | null) ?? []).filter(Boolean);
  } catch (error) {
    console.error(`${tableName} query threw:`, error);
    return [];
  }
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

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-[#e6edf7] bg-[#fbfdff] px-4 py-3">
      <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#7187aa]">{label}</p>
      <p className="mt-1 text-sm font-semibold text-[#36507d]">{value}</p>
    </div>
  );
}

function EmptyRows({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-dashed border-[#d6e1ef] bg-[#f8fbff] px-4 py-6 text-sm text-[#6880a4]">
      {message}
    </div>
  );
}

function GenericDataTable({ rows }: { rows: GenericTableRow[] }) {
  const keys = Array.from(
    rows.reduce((set, row) => {
      Object.keys(row).forEach((key) => set.add(key));
      return set;
    }, new Set<string>()),
  );

  if (keys.length === 0) {
    return <EmptyRows message="No columns available to display." />;
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-[#e6edf7]">
      <table className="min-w-full divide-y divide-[#e6edf7] text-left text-sm">
        <thead className="bg-[#f7faff] text-xs uppercase tracking-[0.08em] text-[#7187aa]">
          <tr>
            {keys.map((key) => (
              <th key={key} className="px-3 py-2.5 whitespace-nowrap font-semibold">
                {humanizeKey(key)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#eef3fa] bg-white text-[#334d7b]">
          {rows.map((row, rowIndex) => {
            const rowKey =
              typeof row.id === "string"
                ? row.id
                : `${rowIndex}-${keys.map((key) => formatCellValue(row[key])).join("|")}`;

            return (
              <tr key={rowKey}>
                {keys.map((key) => (
                  <td key={`${rowKey}-${key}`} className="px-3 py-2.5 align-top text-[#4f668b]">
                    <span
                      className={cn(
                        "inline-block max-w-[24rem] break-words",
                        key.endsWith("_path") && "font-mono text-xs",
                      )}
                    >
                      {formatCellValue(row[key])}
                    </span>
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function AddRecordButton({
  elderId,
  modal,
  label,
}: {
  elderId: string;
  modal: ElderDetailsModal;
  label: string;
}) {
  return (
    <Link
      href={buildElderDetailsHref(elderId, { modal })}
      className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#efcade] px-3 text-xs font-semibold text-[#34507d] transition hover:bg-[#e8bfd6] sm:text-sm"
    >
      <PlusTinyIcon className="h-4 w-4" />
      {label}
    </Link>
  );
}

const modalInputClass =
  "h-11 w-full rounded-xl border border-[#d7e2ef] bg-white px-3 text-sm text-[#2a3b5f] outline-none transition placeholder:text-[#8ea0ba] focus:border-[#a9c9eb] focus:ring-4 focus:ring-[#a9c9eb]/20";
const modalSelectClass = `${modalInputClass} pr-10`;
const modalTextAreaClass =
  "min-h-28 w-full rounded-xl border border-[#d7e2ef] bg-white px-3 py-2.5 text-sm text-[#2a3b5f] outline-none transition placeholder:text-[#8ea0ba] focus:border-[#a9c9eb] focus:ring-4 focus:ring-[#a9c9eb]/20";

function ModalField({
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

function AddElderRecordModal({
  elderId,
  modal,
  closeHref,
  errorMessage,
}: {
  elderId: string;
  modal: ElderDetailsModal | null;
  closeHref: string;
  errorMessage: string | null;
}) {
  if (!modal) {
    return null;
  }

  const renderError = () =>
    errorMessage ? (
      <div className="rounded-xl border border-[#f5d2da] bg-[#fff3f6] px-4 py-3 text-sm font-medium text-[#9b4154]">
        {errorMessage}
      </div>
    ) : null;

  if (modal === "add-medical-info") {
    return (
      <ModalShell
        title={getAddModalTitle(modal)}
        closeHref={closeHref}
        formId="add-elder-medical-info-form"
        submitLabel="Save Medical Info"
      >
        <form id="add-elder-medical-info-form" action={addElderMedicalInfoAction} className="space-y-4">
          <input type="hidden" name="elderId" value={elderId} />
          {renderError()}

          <ModalField label="General Health Condition" required>
            <input
              name="generalHealthCondition"
              className={modalInputClass}
              placeholder="e.g. Hypertension, Diabetes"
              required
            />
          </ModalField>

          <ModalField label="Medical Notes">
            <textarea
              name="medicalNotes"
              className={modalTextAreaClass}
              placeholder="Additional notes..."
            />
          </ModalField>
        </form>
      </ModalShell>
    );
  }

  if (modal === "add-vitals") {
    return (
      <ModalShell
        title={getAddModalTitle(modal)}
        closeHref={closeHref}
        formId="add-elder-vitals-form"
        submitLabel="Save Vitals"
      >
        <form id="add-elder-vitals-form" action={addElderVitalsAction} className="space-y-4">
          <input type="hidden" name="elderId" value={elderId} />
          {renderError()}

          <div className="grid gap-4 sm:grid-cols-2">
            <ModalField label="Measured At" required>
              <input type="datetime-local" name="measuredAt" className={modalInputClass} required />
            </ModalField>
            <ModalField label="Heart Rate (bpm)">
              <input type="number" name="heartRate" className={modalInputClass} placeholder="72" />
            </ModalField>
            <ModalField label="Systolic BP">
              <input type="number" name="bloodPressureSystolic" className={modalInputClass} placeholder="120" />
            </ModalField>
            <ModalField label="Diastolic BP">
              <input type="number" name="bloodPressureDiastolic" className={modalInputClass} placeholder="80" />
            </ModalField>
            <ModalField label="Temperature (deg C)">
              <input type="number" step="0.1" name="temperatureC" className={modalInputClass} placeholder="36.8" />
            </ModalField>
            <ModalField label="Blood Sugar (mg/dL)">
              <input type="number" name="bloodSugarMgdl" className={modalInputClass} placeholder="110" />
            </ModalField>
            <ModalField label="Oxygen Saturation (%)">
              <input type="number" name="oxygenSaturationPercent" className={modalInputClass} placeholder="98" />
            </ModalField>
            <ModalField label="Weight (kg)">
              <input type="number" step="0.1" name="weightKg" className={modalInputClass} placeholder="70.5" />
            </ModalField>
          </div>

          <ModalField label="Notes">
            <textarea name="notes" className={modalTextAreaClass} placeholder="Optional notes..." />
          </ModalField>
        </form>
      </ModalShell>
    );
  }

  if (modal === "add-health-record") {
    return (
      <ModalShell
        title={getAddModalTitle(modal)}
        closeHref={closeHref}
        formId="add-elder-health-record-form"
        submitLabel="Save Health Record"
      >
        <form id="add-elder-health-record-form" action={addElderHealthRecordAction} className="space-y-4">
          <input type="hidden" name="elderId" value={elderId} />
          {renderError()}

          <div className="grid gap-4 sm:grid-cols-2">
            <ModalField label="Record Type" required>
              <select name="recordType" className={modalSelectClass} defaultValue="Check-up" required>
                <option value="Check-up">Check-up</option>
                <option value="Diagnosis">Diagnosis</option>
                <option value="Lab Test">Lab Test</option>
                <option value="Procedure">Procedure</option>
                <option value="Follow-up">Follow-up</option>
              </select>
            </ModalField>
            <ModalField label="Name" required>
              <input name="name" className={modalInputClass} placeholder="Record title" required />
            </ModalField>
            <ModalField label="Record Date">
              <input type="date" name="recordDate" className={modalInputClass} />
            </ModalField>
            <ModalField label="Severity">
              <select name="severity" className={modalSelectClass} defaultValue="">
                <option value="">Select severity</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </ModalField>
            <ModalField label="Status">
              <select name="status" className={modalSelectClass} defaultValue="">
                <option value="">Select status</option>
                <option value="active">Active</option>
                <option value="monitoring">Monitoring</option>
                <option value="resolved">Resolved</option>
                <option value="archived">Archived</option>
              </select>
            </ModalField>
          </div>

          <ModalField label="Notes">
            <textarea name="notes" className={modalTextAreaClass} placeholder="Optional notes..." />
          </ModalField>
        </form>
      </ModalShell>
    );
  }

  if (modal === "add-medication") {
    return (
      <ModalShell
        title={getAddModalTitle(modal)}
        closeHref={closeHref}
        formId="add-elder-medication-form"
        submitLabel="Save Medication"
      >
        <form id="add-elder-medication-form" action={addElderMedicationAction} className="space-y-4">
          <input type="hidden" name="elderId" value={elderId} />
          {renderError()}

          <div className="grid gap-4 sm:grid-cols-2">
            <ModalField label="Medicine Name" required>
              <input name="medicineName" className={modalInputClass} placeholder="e.g. Metformin" required />
            </ModalField>
            <ModalField label="Dosage">
              <input name="dosage" className={modalInputClass} placeholder="e.g. 500mg" />
            </ModalField>
            <ModalField label="Frequency">
              <input name="frequency" className={modalInputClass} placeholder="e.g. Twice daily" />
            </ModalField>
            <ModalField label="Time of Day">
              <input name="timeOfDay" className={modalInputClass} placeholder="Morning / Evening" />
            </ModalField>
            <ModalField label="Duration">
              <input name="duration" className={modalInputClass} placeholder="e.g. 30 days" />
            </ModalField>
          </div>

          <ModalField label="Instructions">
            <textarea
              name="instructions"
              className={modalTextAreaClass}
              placeholder="Before meal, after meal, etc."
            />
          </ModalField>
        </form>
      </ModalShell>
    );
  }

  if (modal === "add-alert") {
    return (
      <ModalShell
        title={getAddModalTitle(modal)}
        closeHref={closeHref}
        formId="add-elder-alert-form"
        submitLabel="Save Alert"
      >
        <form id="add-elder-alert-form" action={addElderAlertAction} className="space-y-4">
          <input type="hidden" name="elderId" value={elderId} />
          {renderError()}

          <div className="grid gap-4 sm:grid-cols-2">
            <ModalField label="Alert Time" required>
              <input type="datetime-local" name="alertTime" className={modalInputClass} required />
            </ModalField>
            <ModalField label="Detected Object" required>
              <input
                name="detectedObject"
                className={modalInputClass}
                placeholder="e.g. Fall, unusual motion"
                required
              />
            </ModalField>
            <div className="sm:col-span-2">
              <ModalField label="Photo Path">
                <input
                  name="photoPath"
                  className={modalInputClass}
                  placeholder="alerts/elder-123/photo.jpg"
                />
              </ModalField>
            </div>
          </div>
        </form>
      </ModalShell>
    );
  }

  return (
    <ModalShell
      title={getAddModalTitle(modal)}
      closeHref={closeHref}
      formId="add-elder-safety-info-form"
      submitLabel="Save Safety Info"
    >
      <form id="add-elder-safety-info-form" action={addElderSafetyInfoAction} className="space-y-4">
        <input type="hidden" name="elderId" value={elderId} />
        {renderError()}

        <div className="grid gap-4 sm:grid-cols-2">
          <ModalField label="Primary Contact Name" required>
            <input name="primaryContactName" className={modalInputClass} placeholder="Full name" required />
          </ModalField>
          <ModalField label="Primary Contact Phone" required>
            <input name="primaryContactPhone" className={modalInputClass} placeholder="+1234567890" required />
          </ModalField>
          <ModalField label="Primary Contact Relationship">
            <input name="primaryContactRelationship" className={modalInputClass} placeholder="Son / Daughter / Spouse" />
          </ModalField>
          <ModalField label="Secondary Contact Name">
            <input name="secondaryContactName" className={modalInputClass} placeholder="Optional" />
          </ModalField>
          <ModalField label="Secondary Contact Phone">
            <input name="secondaryContactPhone" className={modalInputClass} placeholder="Optional" />
          </ModalField>
          <ModalField label="Secondary Contact Relationship">
            <input name="secondaryContactRelationship" className={modalInputClass} placeholder="Optional" />
          </ModalField>
        </div>

        <ModalField label="Additional Safety Info">
          <textarea
            name="additionalSafetyInfo"
            className={modalTextAreaClass}
            placeholder="Home safety notes, emergency instructions, etc."
          />
        </ModalField>
      </form>
    </ModalShell>
  );
}

function ModalShell({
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

export default async function ElderDetailsPage({ params, searchParams }: ElderDetailsPageProps) {
  const { id } = await params;
  const resolvedSearchParams = (await searchParams) ?? {};
  const activeModal = resolveModal(resolvedSearchParams.modal);
  const noticeMessage = getNoticeMessage(resolveNotice(resolvedSearchParams.notice));
  const errorMessage = getErrorMessage(resolveError(resolvedSearchParams.error));
  const { supabase } = await requireUser();

  const { data, error } = await supabase
    .from("elders")
    .select(
      "id, patient_code, full_name, age, date_of_birth, blood_type, phone_number, home_address, created_at, updated_at",
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Elder details query failed:", error.message);
  }

  const elder = (data as ElderRow | null) ?? null;
  if (!elder) {
    notFound();
  }

  const relatedSections: ElderRelatedSection[] = await Promise.all(
    elderRelatedTables.map(async (table) => ({
      ...table,
      rows: await loadRelatedRows(supabase, table.tableName, elder.id),
    })),
  );
  const closeModalHref = buildElderDetailsHref(elder.id);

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
                <span className="text-[#36507d]">Elder Details</span>
              </div>
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#364f7d] sm:text-3xl">
                {elder.full_name?.trim() || "Unnamed Elder"}
              </h1>
              <p className="mt-1 text-sm text-[#6f84a8] sm:text-base">
                {elder.patient_code ?? "E-----"} | {elder.age ?? "-"} years
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <LanguageSwitcher compact />
              <Link
                href={`/profile?modal=new-appointment&prefillPatient=elder:${elder.id}`}
                scroll={false}
                className="inline-flex h-11 items-center justify-center rounded-xl bg-[#f2a5b8] px-4 text-sm font-semibold text-[#21406f] transition hover:bg-[#ec96ac]"
              >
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
          <SectionCard title="Elder Profile" subtitle="Base fields from the `elders` table.">
            <form action={updateElderProfileAction} className="space-y-5">
              <input type="hidden" name="elderId" value={elder.id} />

              <div className="grid gap-4 sm:grid-cols-2">
                <ModalField label="Patient Code">
                  <input
                    value={elder.patient_code ?? ""}
                    readOnly
                    className="h-11 w-full rounded-xl border border-[#d7e2ef] bg-[#f7faff] px-3 text-sm text-[#607598]"
                  />
                </ModalField>
                <ModalField label="Full Name" required>
                  <input
                    name="fullName"
                    defaultValue={elder.full_name ?? ""}
                    required
                    className={modalInputClass}
                  />
                </ModalField>
                <ModalField label="Age">
                  <input
                    type="number"
                    name="age"
                    min={0}
                    defaultValue={elder.age ?? ""}
                    className={modalInputClass}
                    placeholder="Years"
                  />
                </ModalField>
                <ModalField label="Date of Birth">
                  <input
                    type="date"
                    name="dateOfBirth"
                    defaultValue={elder.date_of_birth ?? ""}
                    className={modalInputClass}
                  />
                </ModalField>
                <ModalField label="Blood Type">
                  <input
                    name="bloodType"
                    defaultValue={elder.blood_type ?? ""}
                    className={modalInputClass}
                    placeholder="A+, O-, ..."
                  />
                </ModalField>
                <ModalField label="Phone Number">
                  <input
                    name="phoneNumber"
                    defaultValue={elder.phone_number ?? ""}
                    className={modalInputClass}
                    placeholder="+1234567890"
                  />
                </ModalField>
                <div className="sm:col-span-2">
                  <ModalField label="Home Address">
                    <textarea
                      name="homeAddress"
                      defaultValue={elder.home_address ?? ""}
                      className={modalTextAreaClass}
                      placeholder="Street, city, country"
                    />
                  </ModalField>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <InfoRow label="Created At" value={formatDateTime(elder.created_at)} />
                <InfoRow label="Updated At" value={formatDateTime(elder.updated_at)} />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-[#f2a5b8] px-5 text-sm font-semibold text-[#21406f] transition hover:bg-[#ec96ac]"
                >
                  Save Elder Profile
                </button>
              </div>
            </form>
          </SectionCard>

          <div className="space-y-5">
            <SectionCard title="Access Code Sharing">
              <p className="text-sm leading-6 text-[#5f7498]">
                Keep <span className="font-semibold text-[#36507d]">{elder.patient_code ?? "E-----"}</span> as the
                patient link code for linking and support.
              </p>
            </SectionCard>
            <SectionCard title="Elder Detail Tables">
              <p className="text-sm leading-6 text-[#5f7498]">
                The sections below mirror the baby details page structure and load data directly from each elder-related table.
              </p>
            </SectionCard>
          </div>
        </div>

        <div id="monitoring-dashboard" className="grid gap-5 xl:grid-cols-2">
          {relatedSections.slice(0, 2).map((section) => {
            const modal = getModalForTable(section.tableName);
            return (
              <SectionCard
                key={section.tableName}
                title={section.title}
                subtitle={section.subtitle}
                headerAction={
                  modal ? (
                    <AddRecordButton
                      elderId={elder.id}
                      modal={modal}
                      label={getAddButtonLabel(section.tableName)}
                    />
                  ) : null
                }
              >
                {section.rows.length === 0 ? (
                  <EmptyRows message={`No records yet in ${section.tableName}.`} />
                ) : (
                  <GenericDataTable rows={section.rows} />
                )}
              </SectionCard>
            );
          })}
        </div>

        <div className="grid gap-5 xl:grid-cols-2">
          {relatedSections.slice(2, 4).map((section) => {
            const modal = getModalForTable(section.tableName);
            return (
              <SectionCard
                key={section.tableName}
                title={section.title}
                subtitle={section.subtitle}
                headerAction={
                  modal ? (
                    <AddRecordButton
                      elderId={elder.id}
                      modal={modal}
                      label={getAddButtonLabel(section.tableName)}
                    />
                  ) : null
                }
              >
                {section.rows.length === 0 ? (
                  <EmptyRows message={`No records yet in ${section.tableName}.`} />
                ) : (
                  <GenericDataTable rows={section.rows} />
                )}
              </SectionCard>
            );
          })}
        </div>

        <div className="grid gap-5 xl:grid-cols-2">
          {relatedSections.slice(4, 6).map((section) => {
            const modal = getModalForTable(section.tableName);
            return (
              <SectionCard
                key={section.tableName}
                title={section.title}
                subtitle={section.subtitle}
                headerAction={
                  modal ? (
                    <AddRecordButton
                      elderId={elder.id}
                      modal={modal}
                      label={getAddButtonLabel(section.tableName)}
                    />
                  ) : null
                }
              >
                {section.rows.length === 0 ? (
                  <EmptyRows message={`No records yet in ${section.tableName}.`} />
                ) : (
                  <GenericDataTable rows={section.rows} />
                )}
              </SectionCard>
            );
          })}
        </div>
      </div>

      <AddElderRecordModal
        elderId={elder.id}
        modal={activeModal}
        closeHref={closeModalHref}
        errorMessage={errorMessage}
      />
    </main>
  );
}

function PlusTinyIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14M5 12h14" />
    </svg>
  );
}

function CloseIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}







