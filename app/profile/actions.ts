"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireUserSession } from "@/lib/auth/require-user-session";

type ProfileNotice =
  | "patient-linked"
  | "appointment-created"
  | "baby-created"
  | "elder-created";
type ProfileError =
  | "invalid-link-input"
  | "link-patient-failed"
  | "schedule-appointment-failed"
  | "invalid-create-input"
  | "create-baby-failed"
  | "create-elder-failed";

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

function readIntOrNull(formData: FormData, key: string) {
  const raw = readString(formData, key);
  if (!raw) return null;

  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) ? parsed : null;
}

function parsePatientSelectionValue(value: string): string | null {
  if (!value) return null;

  const [patientType, patientId] = value.split(":");
  if ((patientType !== "baby" && patientType !== "elder") || !patientId) {
    return null;
  }

  return `${patientType}:${patientId}`;
}

function buildProfileHref(params: {
  notice?: ProfileNotice | null;
  error?: ProfileError | null;
  reason?: string | null;
  modal?: "new-appointment" | null;
  prefillPatientSelection?: string | null;
}) {
  const query = new URLSearchParams();

  if (params.notice) {
    query.set("notice", params.notice);
  }

  if (params.error) {
    query.set("error", params.error);
  }

  if (params.reason) {
    query.set("reason", params.reason);
  }

  if (params.modal) {
    query.set("modal", params.modal);
  }

  if (params.prefillPatientSelection) {
    query.set("prefillPatient", params.prefillPatientSelection);
  }

  const encoded = query.toString();
  return encoded ? `/profile?${encoded}` : "/profile";
}

export async function logoutFromProfileAction() {
  const { supabase } = await requireUserSession();
  const { error } = await supabase.auth.signOut();

  if (error) {
    console.error("Profile logout failed:", error.message);
  }

  redirect("/auth");
}

export async function createBabyFromProfileAction(formData: FormData) {
  const name = readString(formData, "name");
  const dateOfBirth = readOptionalString(formData, "dateOfBirth");

  if (!name) {
    redirect(buildProfileHref({ error: "invalid-create-input" }));
  }

  try {
    const { supabase, user } = await requireUserSession();
    const babyId = crypto.randomUUID();

    const { error } = await supabase
      .from("babies")
      .insert({
        id: babyId,
        name,
        date_of_birth: dateOfBirth,
        gender: readOptionalString(formData, "gender"),
        congenital_problems: readOptionalString(formData, "congenitalProblems"),
        weight_at_birth: readNumberOrNull(formData, "weightAtBirth"),
        length_at_birth: readNumberOrNull(formData, "lengthAtBirth"),
        head_circumference: readNumberOrNull(formData, "headCircumference"),
        created_by: user.id,
      });

    if (error) {
      console.error("Profile create baby failed:", error.message);
      redirect(
        buildProfileHref({
          error: "create-baby-failed",
          reason: error.message.slice(0, 180),
        }),
      );
    }

    const { error: linkError } = await supabase.from("user_babies").insert({
      user_id: user.id,
      baby_id: babyId,
    });

    const linkErrorCode = (linkError as { code?: string } | null)?.code;
    if (linkError && linkErrorCode !== "23505") {
      console.error("Profile auto-link baby failed:", linkError.message);
      redirect(
        buildProfileHref({
          error: "create-baby-failed",
          reason: linkError.message.slice(0, 180),
        }),
      );
    }

    revalidatePath("/profile");
    redirect(`/patients/babies/${babyId}`);
  } catch (error) {
    if (isNextRedirectError(error)) {
      throw error;
    }

    console.error("Profile create baby action failed:", error);
    const message = error instanceof Error ? error.message : "Unexpected error";
    redirect(
      buildProfileHref({
        error: "create-baby-failed",
        reason: message.slice(0, 180),
      }),
    );
  }
}

export async function createElderFromProfileAction(formData: FormData) {
  const fullName = readString(formData, "fullName");

  if (!fullName) {
    redirect(buildProfileHref({ error: "invalid-create-input" }));
  }

  try {
    const { supabase, user } = await requireUserSession();
    const elderId = crypto.randomUUID();

    const { error } = await supabase
      .from("elders")
      .insert({
        id: elderId,
        full_name: fullName,
        age: readIntOrNull(formData, "age"),
        date_of_birth: readOptionalString(formData, "dateOfBirth"),
        blood_type: readOptionalString(formData, "bloodType"),
        phone_number: readOptionalString(formData, "phoneNumber"),
        home_address: readOptionalString(formData, "homeAddress"),
        created_by: user.id,
      });

    if (error) {
      console.error("Profile create elder failed:", error.message);
      redirect(
        buildProfileHref({
          error: "create-elder-failed",
          reason: error.message.slice(0, 180),
        }),
      );
    }

    const { error: linkError } = await supabase.from("user_elders").insert({
      user_id: user.id,
      elder_id: elderId,
    });

    const linkErrorCode = (linkError as { code?: string } | null)?.code;
    if (linkError && linkErrorCode !== "23505") {
      console.error("Profile auto-link elder failed:", linkError.message);
      redirect(
        buildProfileHref({
          error: "create-elder-failed",
          reason: linkError.message.slice(0, 180),
        }),
      );
    }

    revalidatePath("/profile");
    redirect(`/patients/elders/${elderId}`);
  } catch (error) {
    if (isNextRedirectError(error)) {
      throw error;
    }

    console.error("Profile create elder action failed:", error);
    const message = error instanceof Error ? error.message : "Unexpected error";
    redirect(
      buildProfileHref({
        error: "create-elder-failed",
        reason: message.slice(0, 180),
      }),
    );
  }
}

export async function linkPatientFromProfileAction(formData: FormData) {
  const patientType = readString(formData, "patientType");
  const patientCode = readString(formData, "patientCode").toUpperCase();

  if (!patientCode || (patientType !== "baby" && patientType !== "elder")) {
    redirect(buildProfileHref({ error: "invalid-link-input" }));
  }

  try {
    const { supabase } = await requireUserSession();

    const { error } =
      patientType === "baby"
        ? await supabase.rpc("link_baby_by_code", { code: patientCode })
        : await supabase.rpc("link_elder_by_code", { code: patientCode });

    if (error) {
      console.error("Profile link patient by code failed:", error.message);
      redirect(
        buildProfileHref({
          error: "link-patient-failed",
          reason: error.message.slice(0, 180),
        }),
      );
    }

    revalidatePath("/profile");
    redirect(buildProfileHref({ notice: "patient-linked" }));
  } catch (error) {
    if (isNextRedirectError(error)) {
      throw error;
    }

    console.error("Profile link patient action failed:", error);
    const message = error instanceof Error ? error.message : "Unexpected error";
    redirect(
      buildProfileHref({
        error: "link-patient-failed",
        reason: message.slice(0, 180),
      }),
    );
  }
}

export async function scheduleAppointmentFromProfileAction(formData: FormData) {
  const patientSelection = readString(formData, "patientSelection");
  const appointmentDate = readString(formData, "appointmentDate");
  const appointmentTime = readString(formData, "appointmentTime");
  const appointmentType = readString(formData, "appointmentType");
  const notes = readOptionalString(formData, "notes");
  const normalizedSelection = parsePatientSelectionValue(patientSelection);

  const buildOnErrorHref = (selection: string | null) =>
    buildProfileHref({
      error: "schedule-appointment-failed",
      modal: "new-appointment",
      prefillPatientSelection: selection,
    });

  if (!normalizedSelection || !appointmentDate || !appointmentTime || !appointmentType) {
    redirect(buildOnErrorHref(normalizedSelection));
  }

  const [patientType, patientId] = normalizedSelection.split(":");
  if ((patientType !== "baby" && patientType !== "elder") || !patientId) {
    redirect(buildOnErrorHref(normalizedSelection));
  }

  try {
    const { supabase, user } = await requireUserSession();
    const appointmentAt = `${appointmentDate}T${appointmentTime}:00`;

    const payload =
      patientType === "baby"
        ? {
            patient_type: "baby" as const,
            baby_id: patientId,
            elder_id: null,
          }
        : {
            patient_type: "elder" as const,
            baby_id: null,
            elder_id: patientId,
          };

    const { error } = await supabase.from("appointments").insert({
      ...payload,
      appointment_at: appointmentAt,
      appointment_type: appointmentType,
      notes,
      status: "upcoming",
      created_by: user.id,
    });

    if (error) {
      console.error("Profile schedule appointment failed:", error.message);
      redirect(buildOnErrorHref(normalizedSelection));
    }

    revalidatePath("/profile");
    redirect(buildProfileHref({ notice: "appointment-created" }));
  } catch (error) {
    if (isNextRedirectError(error)) {
      throw error;
    }

    console.error("Profile schedule appointment action failed:", error);
    redirect(buildOnErrorHref(normalizedSelection));
  }
}
