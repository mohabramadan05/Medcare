import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { ReactNode, SVGProps } from "react";

import LanguageSwitcher from "@/components/layout/LanguageSwitcher";
import { createClient } from "@/utils/supabase/server";

type ElderMonitoringPageProps = {
  params: Promise<{ id: string }> | { id: string };
  searchParams?:
    | Promise<Record<string, string | string[] | undefined>>
    | Record<string, string | string[] | undefined>;
};

type ProfileRow = {
  role: string | null;
};

type ElderRow = {
  id: string;
  patient_code: string | null;
  full_name: string | null;
  age: number | null;
  date_of_birth: string | null;
  blood_type: string | null;
};

type UserElderLinkRow = {
  elder_id: string;
};

type ElderAlertRow = {
  id: string;
  alert_time: string | null;
  detected_object: string | null;
  created_at: string | null;
};

type ElderVitalsRow = {
  heart_rate: number | null;
  oxygen_saturation_percent: number | null;
  temperature_c: number | null;
};

type HeartRange = "day" | "week";

type SafetyAlertItem = {
  id: string;
  title: string;
  subtitle: string;
  tone: "warning" | "info";
  icon: "walking" | "resting" | "medication" | "warning";
};

const DAY_HEART_SERIES = [
  { label: "00:00", bpm: 65 },
  { label: "01:00", bpm: 63 },
  { label: "02:00", bpm: 61 },
  { label: "03:00", bpm: 60 },
  { label: "04:00", bpm: 58 },
  { label: "05:00", bpm: 56 },
  { label: "06:00", bpm: 54 },
  { label: "07:00", bpm: 72 },
  { label: "08:00", bpm: 78 },
  { label: "09:00", bpm: 80 },
  { label: "10:00", bpm: 82 },
  { label: "11:00", bpm: 85 },
  { label: "12:00", bpm: 88 },
  { label: "13:00", bpm: 90 },
  { label: "14:00", bpm: 92 },
  { label: "15:00", bpm: 94 },
  { label: "16:00", bpm: 96 },
  { label: "17:00", bpm: 98 },
  { label: "18:00", bpm: 94 },
  { label: "19:00", bpm: 90 },
  { label: "20:00", bpm: 87 },
  { label: "21:00", bpm: 84 },
  { label: "22:00", bpm: 80 },
  { label: "23:00", bpm: 76 },
] as const;

const WEEK_HEART_SERIES = [
  { label: "Mon", bpm: 84 },
  { label: "Tue", bpm: 86 },
  { label: "Wed", bpm: 83 },
  { label: "Thu", bpm: 88 },
  { label: "Fri", bpm: 91 },
  { label: "Sat", bpm: 87 },
  { label: "Sun", bpm: 85 },
] as const;

async function requireUserForMonitoring() {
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
    console.error("Elder monitoring profile query failed:", profileError.message);
  }

  const typedProfile = (profile as ProfileRow | null) ?? null;
  if (typedProfile?.role && typedProfile.role !== "user") {
    redirect("/auth");
  }

  return { supabase, user };
}

async function loadElderMonitoringData(elderId: string) {
  const { supabase, user } = await requireUserForMonitoring();

  const [linkRes, elderRes, alertsRes, vitalsRes] = await Promise.all([
    supabase
      .from("user_elders")
      .select("elder_id")
      .eq("user_id", user.id)
      .eq("elder_id", elderId)
      .maybeSingle(),
    supabase
      .from("elders")
      .select("id, patient_code, full_name, age, date_of_birth, blood_type")
      .eq("id", elderId)
      .maybeSingle(),
    supabase
      .from("elder_alerts")
      .select("id, alert_time, detected_object, created_at")
      .eq("elder_id", elderId)
      .order("alert_time", { ascending: false })
      .limit(6),
    supabase
      .from("elder_vitals")
      .select("heart_rate, oxygen_saturation_percent, temperature_c")
      .eq("elder_id", elderId)
      .order("measured_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  if (linkRes.error) {
    console.error("Elder monitoring link query failed:", linkRes.error.message);
  }
  if (elderRes.error) {
    console.error("Elder monitoring elder query failed:", elderRes.error.message);
  }
  if (alertsRes.error) {
    console.error("Elder monitoring alerts query failed:", alertsRes.error.message);
  }
  if (vitalsRes.error) {
    console.error("Elder monitoring vitals query failed:", vitalsRes.error.message);
  }

  const link = (linkRes.data as UserElderLinkRow | null) ?? null;
  const elder = (elderRes.data as ElderRow | null) ?? null;
  const alerts = ((alertsRes.data as ElderAlertRow[] | null) ?? []).filter(Boolean);
  const vitals = (vitalsRes.data as ElderVitalsRow | null) ?? null;

  if (!elder || !link) {
    notFound();
  }

  return { elder, alerts, vitals };
}

function resolveRange(value: string | string[] | undefined): HeartRange {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw === "week" ? "week" : "day";
}

function getAgeLabel(params: { dateOfBirth: string | null; fallbackYears: number | null }) {
  if (typeof params.fallbackYears === "number" && Number.isFinite(params.fallbackYears)) {
    return `${params.fallbackYears} years`;
  }

  if (!params.dateOfBirth) return "Age unavailable";

  const dob = new Date(params.dateOfBirth);
  if (Number.isNaN(dob.getTime())) return "Age unavailable";

  const now = new Date();
  const months =
    (now.getFullYear() - dob.getFullYear()) * 12 +
    (now.getMonth() - dob.getMonth()) -
    (now.getDate() < dob.getDate() ? 1 : 0);

  const years = Math.max(Math.floor(months / 12), 0);
  return `${years} years`;
}

function getAlertRelativeTime(value: string | null) {
  if (!value) return "just now";

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "just now";

  const diffMs = Date.now() - parsed.getTime();
  if (diffMs <= 0) return "just now";

  const minutes = Math.floor(diffMs / (1000 * 60));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;

  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

function mapAlertToSafetyItem(alert: ElderAlertRow): SafetyAlertItem {
  const text = (alert.detected_object ?? "").trim().toLowerCase();
  const alertAt = alert.alert_time ?? alert.created_at;
  const subtitle = getAlertRelativeTime(alertAt);

  if (text.includes("fall") || text.includes("emergency")) {
    return {
      id: alert.id,
      title: alert.detected_object?.trim() || "Possible fall detected",
      subtitle,
      tone: "warning",
      icon: "warning",
    };
  }

  if (text.includes("medication") || text.includes("pill")) {
    return {
      id: alert.id,
      title: "Medication taken on time",
      subtitle,
      tone: "info",
      icon: "medication",
    };
  }

  if (text.includes("rest") || text.includes("living")) {
    return {
      id: alert.id,
      title: "Resting in living room",
      subtitle,
      tone: "info",
      icon: "resting",
    };
  }

  return {
    id: alert.id,
    title: "Normal movement detected",
    subtitle,
    tone: "info",
    icon: "walking",
  };
}

function getSafetyAlerts(alerts: ElderAlertRow[]) {
  const mapped = alerts.map(mapAlertToSafetyItem);
  if (mapped.length > 0) {
    return mapped;
  }

  return [
    {
      id: "sample-1",
      title: "Normal movement detected",
      subtitle: "30 minutes ago",
      tone: "info",
      icon: "walking",
    },
    {
      id: "sample-2",
      title: "Resting in living room",
      subtitle: "1 hour ago",
      tone: "info",
      icon: "resting",
    },
    {
      id: "sample-3",
      title: "Medication taken on time",
      subtitle: "2 hours ago",
      tone: "info",
      icon: "medication",
    },
  ];
}

function buildSeries(range: HeartRange) {
  return range === "week" ? WEEK_HEART_SERIES : DAY_HEART_SERIES;
}

function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export default async function ElderMonitoringPage({
  params,
  searchParams,
}: ElderMonitoringPageProps) {
  const resolvedParams = await params;
  const resolvedSearchParams = (await searchParams) ?? {};
  const elderId = resolvedParams.id;
  const activeRange = resolveRange(resolvedSearchParams.range);

  const { elder, alerts, vitals } = await loadElderMonitoringData(elderId);
  const heartSeries = buildSeries(activeRange);
  const safetyAlerts = getSafetyAlerts(alerts);
  const hasWarning = safetyAlerts.some((item) => item.tone === "warning");

  const elderName = elder.full_name?.trim() || "Unnamed Elder";
  const patientCode = elder.patient_code || `E-${elder.id.slice(0, 6).toUpperCase()}`;
  const ageLabel = getAgeLabel({ dateOfBirth: elder.date_of_birth, fallbackYears: elder.age });
  const bloodTypeLabel = elder.blood_type?.trim() ? `Blood ${elder.blood_type}` : "Blood type unavailable";

  const heartRateValue = vitals?.heart_rate ?? 65;
  const oxygenValue = vitals?.oxygen_saturation_percent ?? 98;
  const temperatureValue = vitals?.temperature_c ?? 36.8;

  return (
    <main className="min-h-screen bg-[#cfeefe] px-4 py-4 text-[13px] text-[#263b61] sm:px-6 sm:text-sm lg:px-8">
      <div className="mx-auto w-full max-w-6xl space-y-4">
        <header className="rounded-[22px] border border-white/70 bg-white/95 p-4 shadow-[0_22px_50px_-34px_rgba(19,52,97,0.35)] sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#6f84a8]">
                <Link href="/profile" className="transition hover:text-[#36507d]">
                  Linked Patients
                </Link>
                <span>/</span>
                <Link href={`/patients/elders/${elder.id}`} className="transition hover:text-[#36507d]">
                  Elder Profile
                </Link>
                <span>/</span>
                <span className="text-[#36507d]">Monitoring Dashboard</span>
              </div>
              <h1 className="mt-2 text-lg font-bold tracking-tight text-[#314a77] sm:text-xl">
                {elderName}
              </h1>
              <p className="mt-1 text-xs text-[#6f84a8] sm:text-sm">
                {patientCode} | {ageLabel} | {bloodTypeLabel}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <LanguageSwitcher compact />
              <Link
                href={`/profile?modal=new-appointment&prefillPatient=elder:${elder.id}`}
                scroll={false}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#f2a5b8] px-4 text-xs font-semibold text-[#21406f] transition hover:bg-[#ec96ac]"
              >
                <CalendarMiniIcon className="h-4 w-4" />
                Book Appointment
              </Link>
              <Link
                href={`/patients/elders/${elder.id}`}
                className="inline-flex h-11 items-center justify-center rounded-xl bg-[#dfd4f4] px-4 text-xs font-semibold text-[#4b3b88] transition hover:bg-[#d4c7ef]"
              >
                Back to Elder Profile
              </Link>
            </div>
          </div>
        </header>

        <section className="grid gap-4 xl:grid-cols-[1.05fr_1fr]">
          <MonitorCard
            title="Live Feed"
            icon={<VideoIcon className="h-4 w-4" />}
            rightContent={
              <span className="inline-flex items-center gap-1.5 text-[#3f4c84]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#39b36b]" />
                <span>Live</span>
              </span>
            }
          >
            <div className="space-y-4">
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#44548f] to-[#5f3f8d]">
                <div className="flex h-[180px] flex-col items-center justify-center text-white">
                  <UserSolidIcon className="h-8 w-8" />
                  <p className="mt-2 text-lg font-semibold tracking-tight">Elder Camera Feed</p>
                  <p className="text-xs text-white/85">Living Room</p>
                </div>
              </div>
              <button
                type="button"
                className="inline-flex h-9 items-center gap-2 rounded-2xl bg-[#8ecff1] px-4 text-xs font-semibold text-[#29456f] transition hover:bg-[#80c1e4]"
              >
                <ExpandIcon className="h-4 w-4" />
                Full Screen
              </button>
            </div>
          </MonitorCard>

          <MonitorCard
            title="Safety Alerts"
            icon={<BellIcon className="h-4 w-4" />}
            rightContent={
              <span className="inline-flex items-center gap-1.5 text-[#3f4c84]">
                <span className={cn("h-2.5 w-2.5 rounded-full", hasWarning ? "bg-[#f08b2d]" : "bg-[#39b36b]")} />
                <span>{hasWarning ? "Needs Attention" : "All Clear"}</span>
              </span>
            }
          >
            <ul className="divide-y divide-[#dbe4f2]">
              {safetyAlerts.map((alert) => (
                <li key={alert.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <span
                    className={cn(
                      "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                      alert.tone === "warning"
                        ? "bg-[#f8d7d8] text-[#943242]"
                        : "bg-[#cce6f8] text-[#2f5f8e]",
                    )}
                  >
                    {alert.icon === "walking" ? (
                      <WalkingIcon className="h-4 w-4" />
                    ) : alert.icon === "resting" ? (
                      <CouchIcon className="h-4 w-4" />
                    ) : alert.icon === "medication" ? (
                      <PillsIcon className="h-4 w-4" />
                    ) : (
                      <WarningIcon className="h-4 w-4" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold tracking-tight text-[#1f2d4c]">{alert.title}</p>
                    <p className="text-[11px] text-[#667da4]">{alert.subtitle}</p>
                  </div>
                </li>
              ))}
            </ul>
          </MonitorCard>
        </section>

        <section className="grid gap-4 xl:grid-cols-2">
          <MonitorCard title="Daily Vitals" icon={<HeartWaveIcon className="h-4 w-4" />}>
            <div className="grid gap-2.5 sm:grid-cols-3">
              <MetricTile
                icon={<HeartIcon className="h-7 w-7" />}
                iconClassName="text-[#ef4247]"
                value={String(heartRateValue)}
                label="Heart Rate"
                status="Normal"
              />
              <MetricTile
                icon={<LungsIcon className="h-7 w-7" />}
                iconClassName="text-[#4299e1]"
                value={`${oxygenValue}%`}
                label="SpO2"
                status="Good"
              />
              <MetricTile
                icon={<ThermometerIcon className="h-7 w-7" />}
                iconClassName="text-[#ed8936]"
                value={`${temperatureValue.toFixed(1)} deg C`}
                label="Temperature"
                status="Normal"
              />
            </div>
          </MonitorCard>

          <MonitorCard title="Environmental Data" icon={<HomeIcon className="h-4 w-4" />}>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <MetricTile
                icon={<ThermometerIcon className="h-7 w-7" />}
                iconClassName="text-[#ed8936]"
                value="23.1 deg C"
                label="Room Temp"
              />
              <MetricTile
                icon={<DropIcon className="h-7 w-7" />}
                iconClassName="text-[#4299e1]"
                value="45%"
                label="Humidity"
              />
            </div>
          </MonitorCard>
        </section>

        <section>
          <MonitorCard title="Heart Rate Tracking" icon={<HeartIcon className="h-4 w-4" />}>
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-base font-bold tracking-tight text-[#1f365f] sm:text-lg">
                  Elder&apos;s Heart Rate - {activeRange === "week" ? "Week" : "24 Hour"} Reading
                </h3>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/patients/elders/${elder.id}/monitoring?range=day`}
                    className={cn(
                      "inline-flex h-8 items-center rounded-full border px-3 text-xs font-semibold",
                      activeRange === "day"
                        ? "border-[#f2a5b8] bg-[#fbd0dd] text-[#223861]"
                        : "border-[#c8d6ea] bg-white text-[#4f6387] hover:bg-[#f3f7fc]",
                    )}
                  >
                    24h
                  </Link>
                  <Link
                    href={`/patients/elders/${elder.id}/monitoring?range=week`}
                    className={cn(
                      "inline-flex h-8 items-center rounded-full border px-3 text-xs font-semibold",
                      activeRange === "week"
                        ? "border-[#f2a5b8] bg-[#fbd0dd] text-[#223861]"
                        : "border-[#c8d6ea] bg-white text-[#4f6387] hover:bg-[#f3f7fc]",
                    )}
                  >
                    Week
                  </Link>
                </div>
              </div>

              <HeartRateChart
                labels={heartSeries.map((point) => point.label)}
                values={heartSeries.map((point) => point.bpm)}
                patientCode={patientCode}
              />

              <div className="flex flex-wrap gap-2 rounded-2xl border border-[#d9e3f2] bg-[#f8fbff] p-3">
                <HeartRateZoneBadge color="#48bb78" label="Resting" range="50-70 BPM" />
                <HeartRateZoneBadge color="#f6ad55" label="Normal" range="71-100 BPM" />
                <HeartRateZoneBadge color="#f56565" label="Elevated" range="101-130 BPM" />
                <HeartRateZoneBadge color="#e53e3e" label="High" range="131-160 BPM" />
                <HeartRateZoneBadge color="#7f1d1d" label="Peak" range="161+ BPM" />
              </div>
            </div>
          </MonitorCard>
        </section>
      </div>
    </main>
  );
}

function MonitorCard({
  title,
  icon,
  rightContent,
  children,
}: {
  title: string;
  icon: ReactNode;
  rightContent?: ReactNode;
  children: ReactNode;
}) {
  return (
    <article className="overflow-hidden rounded-[22px] border border-white/70 bg-white/95 shadow-[0_22px_50px_-34px_rgba(19,52,97,0.35)]">
      <header className="flex items-center justify-between gap-3 border-b border-[#eddceb] bg-gradient-to-r from-[#eedeef] via-[#f5e3ef] to-[#f0dfec] px-4 py-2.5 text-[#473b89]">
        <h2 className="flex items-center gap-2 text-sm font-bold tracking-tight sm:text-base">
          {icon}
          <span>{title}</span>
        </h2>
        {rightContent ? <div className="text-[11px] font-semibold sm:text-xs">{rightContent}</div> : null}
      </header>
      <div className="p-4">{children}</div>
    </article>
  );
}

function MetricTile({
  icon,
  iconClassName,
  value,
  label,
  status,
}: {
  icon: ReactNode;
  iconClassName: string;
  value: string;
  label: string;
  status?: string;
}) {
  return (
    <div className="rounded-2xl border border-[#d6e0ee] bg-[#f8fbff] p-3.5 text-center">
      <div className={cn("mx-auto flex h-9 w-9 items-center justify-center", iconClassName)}>{icon}</div>
      <p className="mt-2 text-xl font-bold tracking-tight text-[#2b3650] sm:text-2xl">{value}</p>
      <p className="mt-1 text-[11px] text-[#65789f] sm:text-xs">{label}</p>
      {status ? (
        <span className="mt-2 inline-flex rounded-full bg-[#bdebcf] px-2 py-0.5 text-[11px] font-medium text-[#1f6945]">
          {status}
        </span>
      ) : null}
    </div>
  );
}

function HeartRateZoneBadge({
  color,
  label,
  range,
}: {
  color: string;
  label: string;
  range: string;
}) {
  return (
    <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 shadow-[0_10px_20px_-18px_rgba(13,34,64,0.45)]">
      <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: color }} />
      <span className="text-[11px] font-semibold text-[#1f365f]">{label}</span>
      <span className="text-[11px] text-[#5f769f]">({range})</span>
    </div>
  );
}

function HeartRateChart({
  labels,
  values,
  patientCode,
}: {
  labels: string[];
  values: number[];
  patientCode: string;
}) {
  const width = 1100;
  const height = 330;
  const left = 46;
  const right = 20;
  const top = 14;
  const bottom = 48;
  const minY = 40;
  const maxY = 170;
  const chartWidth = width - left - right;
  const chartHeight = height - top - bottom;

  const xFor = (index: number) =>
    left + (labels.length <= 1 ? chartWidth / 2 : (index / (labels.length - 1)) * chartWidth);
  const yFor = (value: number) => top + ((maxY - value) / (maxY - minY)) * chartHeight;

  const polylinePoints = values.map((value, index) => `${xFor(index)},${yFor(value)}`).join(" ");
  const firstPoint = `${xFor(0)},${yFor(values[0] ?? 0)}`;
  const lastPoint = `${xFor(values.length - 1)},${yFor(values[values.length - 1] ?? 0)}`;
  const areaPoints = `${firstPoint} ${polylinePoints} ${lastPoint} ${xFor(values.length - 1)},${top + chartHeight} ${xFor(0)},${top + chartHeight}`;
  const yTicks = [50, 70, 100, 130, 160];

  return (
    <div className="rounded-2xl border border-[#d9e3f2] bg-white p-3">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-[220px] w-full" aria-label={`Heart rate chart for ${patientCode}`}>
        <defs>
          <linearGradient id="elder-heart-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#95c8ea" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#95c8ea" stopOpacity="0.06" />
          </linearGradient>
        </defs>

        {[
          { from: 50, to: 70, color: "#48bb78" },
          { from: 71, to: 100, color: "#f6ad55" },
          { from: 101, to: 130, color: "#f56565" },
          { from: 131, to: 160, color: "#e53e3e" },
        ].map((zone) => (
          <rect
            key={`${zone.from}-${zone.to}`}
            x={left}
            y={yFor(zone.to)}
            width={chartWidth}
            height={Math.max(yFor(zone.from) - yFor(zone.to), 0)}
            fill={zone.color}
            opacity="0.06"
          />
        ))}

        {yTicks.map((tick) => (
          <g key={`tick-${tick}`}>
            <line x1={left} x2={left + chartWidth} y1={yFor(tick)} y2={yFor(tick)} stroke="#dce6f4" strokeDasharray="5 5" />
            <text x={8} y={yFor(tick) + 5} className="fill-[#7088ad] text-[11px] font-medium">
              {tick}
            </text>
          </g>
        ))}

        <polygon points={areaPoints} fill="url(#elder-heart-fill)" />
        <polyline points={polylinePoints} fill="none" stroke="#7fb4dc" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />

        {values.map((value, index) => (
          <circle key={`${labels[index]}-${value}`} cx={xFor(index)} cy={yFor(value)} r="4.5" fill="#ffffff" stroke="#6fa3cc" strokeWidth="2" />
        ))}

        {labels.map((label, index) => {
          const showEvery = labels.length > 12 ? 3 : 1;
          if (index % showEvery !== 0 && index !== labels.length - 1) {
            return null;
          }

          return (
            <text
              key={`label-${label}-${index}`}
              x={xFor(index)}
              y={height - 16}
              textAnchor="middle"
              className="fill-[#7088ad] text-[11px] font-medium"
            >
              {label}
            </text>
          );
        })}
      </svg>

      <p className="mt-2 text-right text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7088ad]">
        Live trend for {patientCode}
      </p>
    </div>
  );
}

function VideoIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M15 6.5h-8A2.5 2.5 0 0 0 4.5 9v6A2.5 2.5 0 0 0 7 17.5h8a2.5 2.5 0 0 0 2.5-2.5V9A2.5 2.5 0 0 0 15 6.5Zm4.6 1.3-2.1 1.3v5.8l2.1 1.3a1 1 0 0 0 1.5-.85V8.65a1 1 0 0 0-1.5-.85Z" />
    </svg>
  );
}

function BellIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 3.8a4.4 4.4 0 0 0-4.4 4.4v2.2c0 .86-.28 1.7-.8 2.38l-1.7 2.22a1 1 0 0 0 .8 1.6h12.2a1 1 0 0 0 .8-1.6l-1.7-2.22a3.95 3.95 0 0 1-.8-2.38V8.2A4.4 4.4 0 0 0 12 3.8Zm0 16.6a2.4 2.4 0 0 0 2.26-1.6H9.74A2.4 2.4 0 0 0 12 20.4Z" />
    </svg>
  );
}

function WarningIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 4.2a1.5 1.5 0 0 0-1.3.76L4.06 16.2A1.5 1.5 0 0 0 5.36 18.5h13.28a1.5 1.5 0 0 0 1.3-2.3L13.3 4.96A1.5 1.5 0 0 0 12 4.2Zm-1 4.8h2v4.4h-2V9Zm1 7.55a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5Z" />
    </svg>
  );
}

function UserSolidIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 12a4.5 4.5 0 1 0-4.5-4.5A4.5 4.5 0 0 0 12 12Zm0 2c-4.14 0-7.5 2.69-7.5 6v1h15v-1c0-3.31-3.36-6-7.5-6Z" />
    </svg>
  );
}

function WalkingIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12.4 4.6a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6Zm-1.5 4.9a1 1 0 0 1 1.38-.28l1.78 1.15a1 1 0 0 1 .45.84v1.85l1.52 2.55a1 1 0 1 1-1.72 1.03l-1.66-2.77a1 1 0 0 1-.14-.51v-1.62l-.65-.43-.82 2.88 1.03 2.63a1 1 0 0 1-1.87.73l-1.12-2.84a1 1 0 0 1-.03-.66l1.1-3.89-1.41.74a1 1 0 1 1-.94-1.76l2.98-1.57Z" />
    </svg>
  );
}

function CouchIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M6.2 7.8A2.2 2.2 0 0 1 8.4 10v1.4h7.2V10a2.2 2.2 0 0 1 4.4 0v6a1 1 0 1 1-2 0v-.8H6v.8a1 1 0 1 1-2 0v-6a2.2 2.2 0 0 1 2.2-2.2ZM6 13.2h12v-1.4H6v1.4Z" />
    </svg>
  );
}

function PillsIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M7.2 5.2a4.5 4.5 0 0 1 6.36 0l5.24 5.24a4.5 4.5 0 1 1-6.36 6.36L7.2 11.56a4.5 4.5 0 0 1 0-6.36Zm1.42 1.41a2.5 2.5 0 0 0 0 3.54l1.38 1.38 3.54-3.54-1.38-1.38a2.5 2.5 0 0 0-3.54 0Zm8.76 8.76a2.5 2.5 0 0 0 0-3.54l-1.38-1.38-3.54 3.54 1.38 1.38a2.5 2.5 0 0 0 3.54 0Z" />
    </svg>
  );
}

function HeartWaveIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M3.8 12.3h3.7l1.6-3.1 2.2 6.2 2.3-4.1H20a1 1 0 1 1 0 2h-7a1 1 0 0 0-.88.52l-1.52 2.7a1 1 0 0 1-1.84-.1L6.6 10.8l-.7 1.35A1 1 0 0 1 5 12.7H3.8a1 1 0 1 1 0-2Zm9.95-9.2a5.4 5.4 0 0 1 7.64 7.64L12 20l-9.4-9.26A5.4 5.4 0 0 1 10.24 3.1c.67.67 1.2 1.5 1.56 2.43.35-.93.88-1.76 1.55-2.43Z" />
    </svg>
  );
}

function HeartIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 21.35 10.55 20C5.4 15.36 2 12.27 2 8.5A4.5 4.5 0 0 1 6.5 4C8.24 4 9.91 4.81 11 6.09 12.09 4.81 13.76 4 15.5 4A4.5 4.5 0 0 1 20 8.5c0 3.77-3.4 6.86-8.55 11.5L12 21.35Z" />
    </svg>
  );
}

function LungsIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M11 3a1 1 0 0 0-1 1v6.4l-1.62-2.43a2 2 0 0 0-3.37.23l-2.1 4.02a6 6 0 0 0 1.3 7.14 4.7 4.7 0 0 0 7.66-3.6V4a1 1 0 0 0-1-1Zm2 0a1 1 0 0 0-1 1v11.76a4.7 4.7 0 0 0 7.66 3.6 6 6 0 0 0 1.3-7.14l-2.1-4.02a2 2 0 0 0-3.37-.23L14 10.4V4a1 1 0 0 0-1-1Z" />
    </svg>
  );
}

function ThermometerIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M14 13.76V5.5a3 3 0 1 0-6 0v8.26a5 5 0 1 0 6 0ZM10 5.5a1 1 0 0 1 2 0V15a1 1 0 0 0 .45.83 3 3 0 1 1-2.9 0A1 1 0 0 0 10 15V5.5Z" />
    </svg>
  );
}

function HomeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="m12 3.5 8.5 7.2a1 1 0 0 1-1.3 1.52L18 11.1V19a1 1 0 0 1-1 1h-3.8v-5.1h-2.4V20H7a1 1 0 0 1-1-1v-7.9l-1.2 1.1a1 1 0 0 1-1.35-1.47L12 3.5Z" />
    </svg>
  );
}

function DropIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 2.8c2.5 3.16 6.2 7.42 6.2 11.14A6.2 6.2 0 1 1 5.8 13.94C5.8 10.2 9.5 5.95 12 2.8Zm-2.9 12.6a1 1 0 0 0-1 1 3.9 3.9 0 0 0 3.9 3.9 1 1 0 1 0 0-2 1.9 1.9 0 0 1-1.9-1.9 1 1 0 0 0-1-1Z" />
    </svg>
  );
}

function ExpandIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M4 4h6v2H6v4H4V4Zm10 0h6v6h-2V6h-4V4ZM4 14h2v4h4v2H4v-6Zm14 0h2v6h-6v-2h4v-4Z" />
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

