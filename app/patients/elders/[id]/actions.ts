"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createClient } from "@/utils/supabase/server";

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

function isNextRedirectError(error: unknown) {
  if (!error || typeof error !== "object") {
    return false;
  }

  const maybeDigest = (error as { digest?: unknown }).digest;
  return typeof maybeDigest === "string" && maybeDigest.startsWith("NEXT_REDIRECT");
}

function readString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function readOptionalString(formData: FormData, key: string) {
  const value = readString(formData, key);
  return value.length > 0 ? value : null;
}

function readIntOrNull(formData: FormData, key: string) {
  const raw = readString(formData, key);
  if (!raw) return null;

  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) ? parsed : null;
}

function readNumberOrNull(formData: FormData, key: string) {
  const raw = readString(formData, key);
  if (!raw) return null;

  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
}

function readDateTimeIsoOrNull(formData: FormData, key: string) {
  const raw = readString(formData, key);
  if (!raw) return null;

  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return parsed.toISOString();
}

function buildElderDetailsHref(
  elderId: string,
  params?: {
    notice?: ElderDetailsNotice | null;
    error?: ElderDetailsError | null;
    modal?: ElderDetailsModal | null;
  },
) {
  const query = new URLSearchParams();

  if (params?.notice) {
    query.set("notice", params.notice);
  }

  if (params?.error) {
    query.set("error", params.error);
  }

  if (params?.modal) {
    query.set("modal", params.modal);
  }

  const encoded = query.toString();
  return encoded
    ? `/patients/elders/${elderId}?${encoded}`
    : `/patients/elders/${elderId}`;
}

async function requireUserSession() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/auth");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role && profile.role !== "user") {
    redirect("/auth");
  }

  return { supabase, user };
}

async function ensureLinkedElderExistsForUser(elderId: string) {
  const { supabase, user } = await requireUserSession();
  const { data, error } = await supabase
    .from("elders")
    .select("id")
    .eq("id", elderId)
    .maybeSingle();

  if (error || !data) {
    console.error("Elder access check failed:", error?.message ?? "not found");
    redirect(buildElderDetailsHref(elderId, { error: "invalid-elder" }));
  }

  return { supabase, user };
}

function revalidateElderPages(elderId: string) {
  revalidatePath(`/patients/elders/${elderId}`);
  revalidatePath("/profile");
}

export async function updateElderProfileAction(formData: FormData) {
  const elderId = readString(formData, "elderId");

  if (!elderId) {
    redirect("/profile");
  }

  const onErrorHref = buildElderDetailsHref(elderId, { error: "update-elder-failed" });

  try {
    const { supabase } = await ensureLinkedElderExistsForUser(elderId);

    const fullName = readString(formData, "fullName");
    const dateOfBirth = readOptionalString(formData, "dateOfBirth");
    const bloodType = readOptionalString(formData, "bloodType");
    const phoneNumber = readOptionalString(formData, "phoneNumber");
    const homeAddress = readOptionalString(formData, "homeAddress");
    const ageValue = readIntOrNull(formData, "age");

    if (!fullName) {
      redirect(onErrorHref);
    }

    const { data, error } = await supabase
      .from("elders")
      .update({
        full_name: fullName,
        age: ageValue,
        date_of_birth: dateOfBirth,
        blood_type: bloodType,
        phone_number: phoneNumber,
        home_address: homeAddress,
      })
      .eq("id", elderId)
      .select("id")
      .maybeSingle();

    if (error || !data) {
      console.error("Update elder profile failed:", error?.message ?? "No row updated");
      redirect(onErrorHref);
    }

    revalidateElderPages(elderId);
    redirect(buildElderDetailsHref(elderId, { notice: "profile-saved" }));
  } catch (error) {
    if (isNextRedirectError(error)) {
      throw error;
    }

    console.error("Update elder profile action failed:", error);
    redirect(onErrorHref);
  }
}

export async function addElderMedicalInfoAction(formData: FormData) {
  const elderId = readString(formData, "elderId");

  if (!elderId) {
    redirect("/profile");
  }

  const onErrorHref = buildElderDetailsHref(elderId, {
    error: "add-medical-info-failed",
    modal: "add-medical-info",
  });

  try {
    const { supabase, user } = await ensureLinkedElderExistsForUser(elderId);

    const generalHealthCondition = readOptionalString(formData, "generalHealthCondition");
    const medicalNotes = readOptionalString(formData, "medicalNotes");

    if (!generalHealthCondition && !medicalNotes) {
      redirect(onErrorHref);
    }

    const { error } = await supabase.from("elder_medical_info").upsert(
      {
        elder_id: elderId,
        general_health_condition: generalHealthCondition,
        medical_notes: medicalNotes,
        updated_by: user.id,
      },
      { onConflict: "elder_id" },
    );

    if (error) {
      console.error("Add elder medical info failed:", error.message);
      redirect(onErrorHref);
    }

    revalidateElderPages(elderId);
    redirect(buildElderDetailsHref(elderId, { notice: "medical-info-added" }));
  } catch (error) {
    if (isNextRedirectError(error)) {
      throw error;
    }

    console.error("Add elder medical info action failed:", error);
    redirect(onErrorHref);
  }
}

export async function addElderVitalsAction(formData: FormData) {
  const elderId = readString(formData, "elderId");

  if (!elderId) {
    redirect("/profile");
  }

  const onErrorHref = buildElderDetailsHref(elderId, {
    error: "add-vitals-failed",
    modal: "add-vitals",
  });

  try {
    const { supabase, user } = await ensureLinkedElderExistsForUser(elderId);

    const measuredAt = readDateTimeIsoOrNull(formData, "measuredAt");

    if (!measuredAt) {
      redirect(onErrorHref);
    }

    const { error } = await supabase.from("elder_vitals").insert({
      elder_id: elderId,
      measured_at: measuredAt,
      blood_pressure_systolic: readIntOrNull(formData, "bloodPressureSystolic"),
      blood_pressure_diastolic: readIntOrNull(formData, "bloodPressureDiastolic"),
      heart_rate: readIntOrNull(formData, "heartRate"),
      temperature_c: readNumberOrNull(formData, "temperatureC"),
      blood_sugar_mgdl: readIntOrNull(formData, "bloodSugarMgdl"),
      oxygen_saturation_percent: readIntOrNull(formData, "oxygenSaturationPercent"),
      weight_kg: readNumberOrNull(formData, "weightKg"),
      notes: readOptionalString(formData, "notes"),
      created_by: user.id,
    });

    if (error) {
      console.error("Add elder vitals failed:", error.message);
      redirect(onErrorHref);
    }

    revalidateElderPages(elderId);
    redirect(buildElderDetailsHref(elderId, { notice: "vitals-added" }));
  } catch (error) {
    if (isNextRedirectError(error)) {
      throw error;
    }

    console.error("Add elder vitals action failed:", error);
    redirect(onErrorHref);
  }
}

export async function addElderHealthRecordAction(formData: FormData) {
  const elderId = readString(formData, "elderId");

  if (!elderId) {
    redirect("/profile");
  }

  const onErrorHref = buildElderDetailsHref(elderId, {
    error: "add-health-record-failed",
    modal: "add-health-record",
  });

  try {
    const { supabase, user } = await ensureLinkedElderExistsForUser(elderId);

    const recordType = readString(formData, "recordType");
    const name = readString(formData, "name");

    if (!recordType || !name) {
      redirect(onErrorHref);
    }

    const { error } = await supabase.from("elder_health_records").insert({
      elder_id: elderId,
      record_type: recordType,
      name,
      record_date: readOptionalString(formData, "recordDate"),
      severity: readOptionalString(formData, "severity"),
      status: readOptionalString(formData, "status"),
      notes: readOptionalString(formData, "notes"),
      created_by: user.id,
    });

    if (error) {
      console.error("Add elder health record failed:", error.message);
      redirect(onErrorHref);
    }

    revalidateElderPages(elderId);
    redirect(buildElderDetailsHref(elderId, { notice: "health-record-added" }));
  } catch (error) {
    if (isNextRedirectError(error)) {
      throw error;
    }

    console.error("Add elder health record action failed:", error);
    redirect(onErrorHref);
  }
}

export async function addElderMedicationAction(formData: FormData) {
  const elderId = readString(formData, "elderId");

  if (!elderId) {
    redirect("/profile");
  }

  const onErrorHref = buildElderDetailsHref(elderId, {
    error: "add-medication-failed",
    modal: "add-medication",
  });

  try {
    const { supabase, user } = await ensureLinkedElderExistsForUser(elderId);

    const medicineName = readString(formData, "medicineName");

    if (!medicineName) {
      redirect(onErrorHref);
    }

    const { error } = await supabase.from("elder_medications").insert({
      elder_id: elderId,
      medicine_name: medicineName,
      dosage: readOptionalString(formData, "dosage"),
      frequency: readOptionalString(formData, "frequency"),
      time_of_day: readOptionalString(formData, "timeOfDay"),
      duration: readOptionalString(formData, "duration"),
      instructions: readOptionalString(formData, "instructions"),
      created_by: user.id,
    });

    if (error) {
      console.error("Add elder medication failed:", error.message);
      redirect(onErrorHref);
    }

    revalidateElderPages(elderId);
    redirect(buildElderDetailsHref(elderId, { notice: "medication-added" }));
  } catch (error) {
    if (isNextRedirectError(error)) {
      throw error;
    }

    console.error("Add elder medication action failed:", error);
    redirect(onErrorHref);
  }
}

export async function addElderAlertAction(formData: FormData) {
  const elderId = readString(formData, "elderId");

  if (!elderId) {
    redirect("/profile");
  }

  const onErrorHref = buildElderDetailsHref(elderId, {
    error: "add-alert-failed",
    modal: "add-alert",
  });

  try {
    const { supabase, user } = await ensureLinkedElderExistsForUser(elderId);

    const alertTime = readDateTimeIsoOrNull(formData, "alertTime");
    const detectedObject = readString(formData, "detectedObject");

    if (!alertTime || !detectedObject) {
      redirect(onErrorHref);
    }

    const { error } = await supabase.from("elder_alerts").insert({
      elder_id: elderId,
      alert_time: alertTime,
      detected_object: detectedObject,
      photo_path: readOptionalString(formData, "photoPath"),
      created_by: user.id,
    });

    if (error) {
      console.error("Add elder alert failed:", error.message);
      redirect(onErrorHref);
    }

    revalidateElderPages(elderId);
    redirect(buildElderDetailsHref(elderId, { notice: "alert-added" }));
  } catch (error) {
    if (isNextRedirectError(error)) {
      throw error;
    }

    console.error("Add elder alert action failed:", error);
    redirect(onErrorHref);
  }
}

export async function addElderSafetyInfoAction(formData: FormData) {
  const elderId = readString(formData, "elderId");

  if (!elderId) {
    redirect("/profile");
  }

  const onErrorHref = buildElderDetailsHref(elderId, {
    error: "add-safety-info-failed",
    modal: "add-safety-info",
  });

  try {
    const { supabase, user } = await ensureLinkedElderExistsForUser(elderId);

    const primaryContactName = readString(formData, "primaryContactName");
    const primaryContactPhone = readString(formData, "primaryContactPhone");

    if (!primaryContactName || !primaryContactPhone) {
      redirect(onErrorHref);
    }

    const { error } = await supabase.from("elder_safety_info").upsert(
      {
        elder_id: elderId,
        primary_contact_name: primaryContactName,
        primary_contact_phone: primaryContactPhone,
        primary_contact_relationship: readOptionalString(formData, "primaryContactRelationship"),
        secondary_contact_name: readOptionalString(formData, "secondaryContactName"),
        secondary_contact_phone: readOptionalString(formData, "secondaryContactPhone"),
        secondary_contact_relationship: readOptionalString(formData, "secondaryContactRelationship"),
        additional_safety_info: readOptionalString(formData, "additionalSafetyInfo"),
        updated_by: user.id,
      },
      { onConflict: "elder_id" },
    );

    if (error) {
      console.error("Add elder safety info failed:", error.message);
      redirect(onErrorHref);
    }

    revalidateElderPages(elderId);
    redirect(buildElderDetailsHref(elderId, { notice: "safety-info-added" }));
  } catch (error) {
    if (isNextRedirectError(error)) {
      throw error;
    }

    console.error("Add elder safety info action failed:", error);
    redirect(onErrorHref);
  }
}





