import { createClient } from "@/utils/supabase/server";

export type DoctorAudience = "baby" | "elder";
type DoctorAudienceValue = DoctorAudience | "both";

export type DoctorCardData = {
  id: string;
  name: string;
  specialty: string;
  rating: string;
  yearsExp: string;
  responseRate: string;
  description: string;
  tags: string[];
  availabilityLabel: string;
};

type DoctorProfileRow = {
  id: string;
  full_name: string | null;
  doctor_specialization: string | null;
  doctor_audience: DoctorAudienceValue | string | null;
  doctor_rating: number | null;
  doctor_years_experience: number | null;
  doctor_response_rate: number | null;
  doctor_bio: string | null;
  doctor_tags: string[] | string | null;
  doctor_availability_label: string | null;
};

const audienceKeywords: Record<DoctorAudience, string[]> = {
  baby: [
    "pediatric",
    "paediatric",
    "newborn",
    "neonat",
    "infant",
    "child",
    "baby",
    "lactation",
    "nicu",
  ],
  elder: [
    "geriat",
    "elder",
    "senior",
    "aging",
    "cardio",
    "rheumat",
    "dementia",
    "alzheimer",
    "mobility",
    "chronic",
  ],
};

function normalizeText(value: string) {
  return value.trim().toLowerCase();
}

function parseTags(rawTags: DoctorProfileRow["doctor_tags"], specialty: string): string[] {
  if (Array.isArray(rawTags)) {
    return rawTags
      .map((tag) => String(tag).trim())
      .filter(Boolean)
      .slice(0, 6);
  }

  if (typeof rawTags === "string") {
    return rawTags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean)
      .slice(0, 6);
  }

  return specialty
    .split(/[,&/]/g)
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, 4);
}

function normalizeAudience(value: DoctorProfileRow["doctor_audience"]): DoctorAudienceValue | null {
  if (typeof value !== "string") return null;
  const normalized = normalizeText(value);
  if (normalized === "baby" || normalized === "elder" || normalized === "both") {
    return normalized;
  }
  return null;
}

function matchesAudience(row: DoctorProfileRow, audience: DoctorAudience) {
  const explicitAudience = normalizeAudience(row.doctor_audience);
  if (explicitAudience) {
    return explicitAudience === "both" || explicitAudience === audience;
  }

  const specialty = normalizeText(row.doctor_specialization ?? "");
  if (!specialty) return false;

  const tagsAsText = Array.isArray(row.doctor_tags)
    ? row.doctor_tags.join(" ").toLowerCase()
    : typeof row.doctor_tags === "string"
      ? row.doctor_tags.toLowerCase()
      : "";

  const source = `${specialty} ${tagsAsText}`;
  return audienceKeywords[audience].some((keyword) => source.includes(keyword));
}

function toDoctorCard(row: DoctorProfileRow): DoctorCardData {
  const specialty = row.doctor_specialization?.trim() || "General Doctor";
  const tags = parseTags(row.doctor_tags, specialty);

  const boundedRating = Math.max(0, Math.min(5, row.doctor_rating ?? 4.8));
  const boundedResponseRate = Math.max(0, Math.min(100, row.doctor_response_rate ?? 90));
  const boundedYears = Math.max(0, row.doctor_years_experience ?? 5);

  return {
    id: row.id,
    name: row.full_name?.trim() || "Doctor",
    specialty,
    rating: boundedRating.toFixed(1),
    yearsExp: String(boundedYears),
    responseRate: `${Math.round(boundedResponseRate)}%`,
    description: row.doctor_bio?.trim() || `Specializes in ${specialty}.`,
    tags,
    availabilityLabel: row.doctor_availability_label?.trim() || "Available for consultation",
  };
}

export async function loadDoctorCardsForAudience(audience: DoctorAudience): Promise<DoctorCardData[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select(
      "id, full_name, doctor_specialization, doctor_audience, doctor_rating, doctor_years_experience, doctor_response_rate, doctor_bio, doctor_tags, doctor_availability_label",
    )
    .eq("role", "doctor")
    .order("created_at", { ascending: false });

  if (error) {
    console.error(`Doctors query failed (${audience}):`, error.message);
    return [];
  }

  const rows = ((data as DoctorProfileRow[] | null) ?? []).filter(Boolean);
  return rows.filter((row) => matchesAudience(row, audience)).map(toDoctorCard);
}
