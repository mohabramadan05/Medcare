"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createClient } from "@/utils/supabase/server";

type BabyDetailsNotice =
  | "profile-saved"
  | "parents-saved"
  | "growth-added"
  | "vaccination-added"
  | "routine-added"
  | "alert-added";
type BabyDetailsError =
  | "update-baby-failed"
  | "update-parents-failed"
  | "add-growth-failed"
  | "add-vaccination-failed"
  | "add-routine-failed"
  | "add-alert-failed"
  | "invalid-baby";
type BabyDetailsModal = "add-growth" | "add-vaccination" | "add-routine" | "add-alert";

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

function readNumberOrNull(formData: FormData, key: string) {
  const raw = readString(formData, key);
  if (!raw) return null;

  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
}

function normalizeDateTimeInput(raw: string) {
  if (!raw) return null;
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(raw) ? `${raw}:00` : raw;
}

function buildBabyDetailsHref(
  babyId: string,
  params?: {
    notice?: BabyDetailsNotice | null;
    error?: BabyDetailsError | null;
    modal?: BabyDetailsModal | null;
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
    ? `/patients/babies/${babyId}?${encoded}`
    : `/patients/babies/${babyId}`;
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

async function ensureLinkedBabyExistsForUser(babyId: string) {
  const { supabase, user } = await requireUserSession();
  const { data, error } = await supabase.from("babies").select("id").eq("id", babyId).maybeSingle();

  if (error || !data) {
    console.error("Baby access check failed:", error?.message ?? "not found");
    redirect(buildBabyDetailsHref(babyId, { error: "invalid-baby" }));
  }

  return { supabase, user };
}

export async function updateBabyProfileAction(formData: FormData) {
  const babyId = readString(formData, "babyId");

  if (!babyId) {
    redirect("/profile");
  }

  const onErrorHref = buildBabyDetailsHref(babyId, { error: "update-baby-failed" });

  try {
    const { supabase } = await ensureLinkedBabyExistsForUser(babyId);

    const name = readString(formData, "name");
    const dateOfBirth = readString(formData, "dateOfBirth");
    const gender = readOptionalString(formData, "gender");
    const congenitalProblems = readOptionalString(formData, "congenitalProblems");
    const weightAtBirth = readNumberOrNull(formData, "weightAtBirth");
    const lengthAtBirth = readNumberOrNull(formData, "lengthAtBirth");
    const headCircumference = readNumberOrNull(formData, "headCircumference");

    if (!name || !dateOfBirth) {
      redirect(onErrorHref);
    }

    const { data, error } = await supabase
      .from("babies")
      .update({
        name,
        date_of_birth: dateOfBirth,
        gender,
        congenital_problems: congenitalProblems,
        weight_at_birth: weightAtBirth,
        length_at_birth: lengthAtBirth,
        head_circumference: headCircumference,
      })
      .eq("id", babyId)
      .select("id")
      .maybeSingle();

    if (error || !data) {
      console.error("Update baby profile failed:", error?.message ?? "No row updated");
      redirect(onErrorHref);
    }

    revalidatePath(`/patients/babies/${babyId}`);
    revalidatePath("/profile");
    redirect(buildBabyDetailsHref(babyId, { notice: "profile-saved" }));
  } catch (error) {
    if (isNextRedirectError(error)) {
      throw error;
    }

    console.error("Update baby profile action failed:", error);
    redirect(onErrorHref);
  }
}

export async function upsertBabyParentsAction(formData: FormData) {
  const babyId = readString(formData, "babyId");

  if (!babyId) {
    redirect("/profile");
  }

  const onErrorHref = buildBabyDetailsHref(babyId, { error: "update-parents-failed" });

  try {
    const { supabase, user } = await requireUserSession();

    const { data: babyExists, error: babyError } = await supabase
      .from("babies")
      .select("id")
      .eq("id", babyId)
      .maybeSingle();

    if (babyError || !babyExists) {
      console.error("Baby parent upsert access check failed:", babyError?.message ?? "not found");
      redirect(buildBabyDetailsHref(babyId, { error: "invalid-baby" }));
    }

    const { data, error } = await supabase
      .from("baby_parents")
      .upsert(
        {
          baby_id: babyId,
          mother_name: readOptionalString(formData, "motherName"),
          mother_email: readOptionalString(formData, "motherEmail"),
          mother_phone: readOptionalString(formData, "motherPhone"),
          mother_relationship: readOptionalString(formData, "motherRelationship"),
          father_name: readOptionalString(formData, "fatherName"),
          father_email: readOptionalString(formData, "fatherEmail"),
          father_phone: readOptionalString(formData, "fatherPhone"),
          father_relationship: readOptionalString(formData, "fatherRelationship"),
          updated_by: user.id,
        },
        { onConflict: "baby_id" },
      )
      .select("baby_id")
      .maybeSingle();

    if (error || !data) {
      console.error("Upsert baby parents failed:", error?.message ?? "No row returned");
      redirect(onErrorHref);
    }

    revalidatePath(`/patients/babies/${babyId}`);
    redirect(buildBabyDetailsHref(babyId, { notice: "parents-saved" }));
  } catch (error) {
    if (isNextRedirectError(error)) {
      throw error;
    }

    console.error("Upsert baby parents action failed:", error);
    redirect(onErrorHref);
  }
}

export async function addBabyGrowthAction(formData: FormData) {
  const babyId = readString(formData, "babyId");

  if (!babyId) {
    redirect("/profile");
  }

  const onErrorHref = buildBabyDetailsHref(babyId, {
    error: "add-growth-failed",
    modal: "add-growth",
  });

  try {
    const { supabase, user } = await ensureLinkedBabyExistsForUser(babyId);

    const recordDate = readString(formData, "recordDate");
    const weightKg = readNumberOrNull(formData, "weightKg");
    const lengthCm = readNumberOrNull(formData, "lengthCm");

    if (!recordDate || (weightKg === null && lengthCm === null)) {
      redirect(onErrorHref);
    }

    const { data, error } = await supabase
      .from("baby_growth")
      .insert({
        baby_id: babyId,
        record_date: recordDate,
        weight_kg: weightKg,
        length_cm: lengthCm,
        created_by: user.id,
      })
      .select("id")
      .maybeSingle();

    if (error || !data) {
      console.error("Add baby growth failed:", error?.message ?? "No row returned");
      redirect(onErrorHref);
    }

    revalidatePath(`/patients/babies/${babyId}`);
    redirect(buildBabyDetailsHref(babyId, { notice: "growth-added" }));
  } catch (error) {
    if (isNextRedirectError(error)) {
      throw error;
    }

    console.error("Add baby growth action failed:", error);
    redirect(onErrorHref);
  }
}

export async function addBabyVaccinationAction(formData: FormData) {
  const babyId = readString(formData, "babyId");

  if (!babyId) {
    redirect("/profile");
  }

  const onErrorHref = buildBabyDetailsHref(babyId, {
    error: "add-vaccination-failed",
    modal: "add-vaccination",
  });

  try {
    const { supabase, user } = await ensureLinkedBabyExistsForUser(babyId);

    const vaccineName = readString(formData, "vaccineName");
    const vaccineDate = readOptionalString(formData, "vaccineDate");
    const dueDate = readOptionalString(formData, "dueDate");
    const dose = readOptionalString(formData, "dose");
    const status = readOptionalString(formData, "status");
    const notes = readOptionalString(formData, "notes");

    if (!vaccineName) {
      redirect(onErrorHref);
    }

    const { data, error } = await supabase
      .from("baby_vaccinations")
      .insert({
        baby_id: babyId,
        vaccine_name: vaccineName,
        vaccine_date: vaccineDate,
        due_date: dueDate,
        dose,
        status,
        notes,
        created_by: user.id,
      })
      .select("id")
      .maybeSingle();

    if (error || !data) {
      console.error("Add baby vaccination failed:", error?.message ?? "No row returned");
      redirect(onErrorHref);
    }

    revalidatePath(`/patients/babies/${babyId}`);
    redirect(buildBabyDetailsHref(babyId, { notice: "vaccination-added" }));
  } catch (error) {
    if (isNextRedirectError(error)) {
      throw error;
    }

    console.error("Add baby vaccination action failed:", error);
    redirect(onErrorHref);
  }
}

export async function addBabyRoutineAction(formData: FormData) {
  const babyId = readString(formData, "babyId");

  if (!babyId) {
    redirect("/profile");
  }

  const onErrorHref = buildBabyDetailsHref(babyId, {
    error: "add-routine-failed",
    modal: "add-routine",
  });

  try {
    const { supabase, user } = await ensureLinkedBabyExistsForUser(babyId);

    const activityTimeRaw = readString(formData, "activityTime");
    const activityTime = normalizeDateTimeInput(activityTimeRaw);
    const activityType = readString(formData, "activityType");
    const details = readOptionalString(formData, "details");

    if (!activityTime || !activityType) {
      redirect(onErrorHref);
    }

    const { data, error } = await supabase
      .from("baby_routine")
      .insert({
        baby_id: babyId,
        activity_time: activityTime,
        activity_type: activityType,
        details,
        created_by: user.id,
      })
      .select("id")
      .maybeSingle();

    if (error || !data) {
      console.error("Add baby routine failed:", error?.message ?? "No row returned");
      redirect(onErrorHref);
    }

    revalidatePath(`/patients/babies/${babyId}`);
    redirect(buildBabyDetailsHref(babyId, { notice: "routine-added" }));
  } catch (error) {
    if (isNextRedirectError(error)) {
      throw error;
    }

    console.error("Add baby routine action failed:", error);
    redirect(onErrorHref);
  }
}

export async function addBabyAlertAction(formData: FormData) {
  const babyId = readString(formData, "babyId");

  if (!babyId) {
    redirect("/profile");
  }

  const onErrorHref = buildBabyDetailsHref(babyId, {
    error: "add-alert-failed",
    modal: "add-alert",
  });

  try {
    const { supabase, user } = await ensureLinkedBabyExistsForUser(babyId);

    const alertTimeRaw = readString(formData, "alertTime");
    const alertTime = normalizeDateTimeInput(alertTimeRaw);
    const detectedObject = readString(formData, "detectedObject");
    const photoPath = readOptionalString(formData, "photoPath");

    if (!alertTime || !detectedObject) {
      redirect(onErrorHref);
    }

    const { data, error } = await supabase
      .from("baby_alerts")
      .insert({
        baby_id: babyId,
        alert_time: alertTime,
        detected_object: detectedObject,
        photo_path: photoPath,
        created_by: user.id,
      })
      .select("id")
      .maybeSingle();

    if (error || !data) {
      console.error("Add baby alert failed:", error?.message ?? "No row returned");
      redirect(onErrorHref);
    }

    revalidatePath(`/patients/babies/${babyId}`);
    redirect(buildBabyDetailsHref(babyId, { notice: "alert-added" }));
  } catch (error) {
    if (isNextRedirectError(error)) {
      throw error;
    }

    console.error("Add baby alert action failed:", error);
    redirect(onErrorHref);
  }
}





