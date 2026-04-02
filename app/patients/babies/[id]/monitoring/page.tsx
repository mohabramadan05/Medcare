import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { SVGProps } from "react";

import LanguageSwitcher from "@/components/layout/LanguageSwitcher";
import { createClient } from "@/utils/supabase/server";

type BabyMonitoringPageProps = {
  params: Promise<{ id: string }> | { id: string };
  searchParams?:
    | Promise<Record<string, string | string[] | undefined>>
    | Record<string, string | string[] | undefined>;
};

type ProfileRow = {
  role: string | null;
};

type BabyRow = {
  id: string;
  patient_code: string | null;
  name: string | null;
  date_of_birth: string | null;
  gender: string | null;
};

type UserBabyLinkRow = {
  baby_id: string;
};

type BabyAlertRow = {
  id: string;
  alert_time: string | null;
  detected_object: string | null;
  created_at: string | null;
};

type HeartRange = "day" | "week";

type MotionAlertItem = {
  id: string;
  title: string;
  subtitle: string;
  tone: "warning" | "info";
  icon: "warning" | "baby" | "bed";
  isNew: boolean;
};

const DAY_HEART_SERIES = [
  { label: "00:00", bpm: 65 },
  { label: "01:00", bpm: 62 },
  { label: "02:00", bpm: 60 },
  { label: "03:00", bpm: 58 },
  { label: "04:00", bpm: 55 },
  { label: "05:00", bpm: 52 },
  { label: "06:00", bpm: 50 },
  { label: "07:00", bpm: 75 },
  { label: "08:00", bpm: 80 },
  { label: "09:00", bpm: 78 },
  { label: "10:00", bpm: 85 },
  { label: "11:00", bpm: 90 },
  { label: "12:00", bpm: 95 },
  { label: "13:00", bpm: 98 },
  { label: "14:00", bpm: 99 },
  { label: "15:00", bpm: 100 },
  { label: "16:00", bpm: 101 },
  { label: "17:00", bpm: 102 },
  { label: "18:00", bpm: 103 },
  { label: "19:00", bpm: 104 },
  { label: "20:00", bpm: 105 },
  { label: "21:00", bpm: 106 },
  { label: "22:00", bpm: 107 },
  { label: "23:00", bpm: 108 },
] as const;

const WEEK_HEART_SERIES = [
  { label: "Mon", bpm: 82 },
  { label: "Tue", bpm: 85 },
  { label: "Wed", bpm: 83 },
  { label: "Thu", bpm: 87 },
  { label: "Fri", bpm: 90 },
  { label: "Sat", bpm: 88 },
  { label: "Sun", bpm: 84 },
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
    console.error("Baby monitoring profile query failed:", profileError.message);
  }

  const typedProfile = (profile as ProfileRow | null) ?? null;
  if (typedProfile?.role && typedProfile.role !== "user") {
    redirect("/auth");
  }

  return { supabase, user };
}

async function loadBabyMonitoringData(babyId: string) {
  const { supabase, user } = await requireUserForMonitoring();

  const [linkRes, babyRes, alertsRes] = await Promise.all([
    supabase
      .from("user_babies")
      .select("baby_id")
      .eq("user_id", user.id)
      .eq("baby_id", babyId)
      .maybeSingle(),
    supabase
      .from("babies")
      .select("id, patient_code, name, date_of_birth, gender")
      .eq("id", babyId)
      .maybeSingle(),
    supabase
      .from("baby_alerts")
      .select("id, alert_time, detected_object, created_at")
      .eq("baby_id", babyId)
      .order("alert_time", { ascending: false })
      .limit(6),
  ]);

  if (linkRes.error) {
    console.error("Baby monitoring link query failed:", linkRes.error.message);
  }
  if (babyRes.error) {
    console.error("Baby monitoring baby query failed:", babyRes.error.message);
  }
  if (alertsRes.error) {
    console.error("Baby monitoring alerts query failed:", alertsRes.error.message);
  }

  const link = (linkRes.data as UserBabyLinkRow | null) ?? null;
  const baby = (babyRes.data as BabyRow | null) ?? null;
  const alerts = ((alertsRes.data as BabyAlertRow[] | null) ?? []).filter(Boolean);

  if (!baby || !link) {
    notFound();
  }

  return { baby, alerts };
}

function resolveRange(value: string | string[] | undefined): HeartRange {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw === "week" ? "week" : "day";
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

function mapAlertToMotionItem(alert: BabyAlertRow): MotionAlertItem {
  const text = (alert.detected_object ?? "").trim().toLowerCase();
  const alertAt = alert.alert_time ?? alert.created_at;
  const isNew = alertAt ? Date.now() - new Date(alertAt).getTime() <= 1000 * 60 * 30 : false;

  if (text.includes("sleep")) {
    return {
      id: alert.id,
      title: "Baby sleeping peacefully",
      subtitle: getAlertRelativeTime(alertAt),
      tone: "info",
      icon: "bed",
      isNew,
    };
  }

  if (text.includes("awake") || text.includes("move") || text.includes("movement")) {
    return {
      id: alert.id,
      title: "Baby awake and moving",
      subtitle: getAlertRelativeTime(alertAt),
      tone: "info",
      icon: "baby",
      isNew,
    };
  }

  return {
    id: alert.id,
    title: text ? `Motion detected: ${alert.detected_object}` : "Motion detected in nursery",
    subtitle: getAlertRelativeTime(alertAt),
    tone: "warning",
    icon: "warning",
    isNew,
  };
}

function getMotionAlerts(alerts: BabyAlertRow[]) {
  const mapped = alerts.map(mapAlertToMotionItem);
  if (mapped.length > 0) {
    return mapped;
  }

  return [
    {
      id: "sample-1",
      title: "Motion detected in nursery",
      subtitle: "2 minutes ago",
      tone: "warning",
      icon: "warning",
      isNew: true,
    },
    {
      id: "sample-2",
      title: "Baby awake and moving",
      subtitle: "15 minutes ago",
      tone: "info",
      icon: "baby",
      isNew: true,
    },
    {
      id: "sample-3",
      title: "Baby sleeping peacefully",
      subtitle: "1 hour ago",
      tone: "info",
      icon: "bed",
      isNew: false,
    },
  ];
}

function buildSeries(range: HeartRange) {
  return range === "week" ? WEEK_HEART_SERIES : DAY_HEART_SERIES;
}

function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export default async function BabyMonitoringPage({
  params,
  searchParams,
}: BabyMonitoringPageProps) {
  const resolvedParams = await params;
  const resolvedSearchParams = (await searchParams) ?? {};
  const babyId = resolvedParams.id;
  const activeRange = resolveRange(resolvedSearchParams.range);

  const { baby, alerts } = await loadBabyMonitoringData(babyId);
  const heartSeries = buildSeries(activeRange);
  const motionAlerts = getMotionAlerts(alerts);
  const newAlertsCount = motionAlerts.filter((item) => item.isNew).length;

  const babyName = baby.name?.trim() || "Unnamed Baby";
  const patientCode = baby.patient_code || `B-${baby.id.slice(0, 6).toUpperCase()}`;
  const ageLabel = getAgeLabelFromDob(baby.date_of_birth);
  const genderLabel = baby.gender?.trim() || "Unknown";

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
                <Link href={`/patients/babies/${baby.id}`} className="transition hover:text-[#36507d]">
                  Baby Profile
                </Link>
                <span>/</span>
                <span className="text-[#36507d]">Monitoring Dashboard</span>
              </div>
              <h1 className="mt-2 text-lg font-bold tracking-tight text-[#314a77] sm:text-xl">
                {babyName}
              </h1>
              <p className="mt-1 text-xs text-[#6f84a8] sm:text-sm">
                {patientCode} | {ageLabel} | {genderLabel}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <LanguageSwitcher compact />
              <Link
                href={`/profile?modal=new-appointment&prefillPatient=baby:${baby.id}`}
                scroll={false}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#f2a5b8] px-4 text-xs font-semibold text-[#21406f] transition hover:bg-[#ec96ac]"
              >
                <CalendarMiniIcon className="h-4 w-4" />
                Book Appointment
              </Link>
              <Link
                href={`/patients/babies/${baby.id}`}
                className="inline-flex h-11 items-center justify-center rounded-xl bg-[#dfd4f4] px-4 text-xs font-semibold text-[#4b3b88] transition hover:bg-[#d4c7ef]"
              >
                Back to Baby Profile
              </Link>
            </div>
          </div>
        </header>

        <section className="grid gap-4 xl:grid-cols-[1.05fr_1fr]">
          <MonitorCard
            title="Live Feed"
            icon={<VideoIcon className="h-5 w-5" />}
            rightContent={
              <span className="inline-flex items-center gap-1.5 text-[#3f4c84]">
                <span className="h-3 w-3 rounded-full bg-[#39b36b]" />
                <span>Live</span>
              </span>
            }
          >
            <div className="space-y-4">
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#44548f] to-[#5f3f8d]">
                <div className="flex h-[180px] flex-col items-center justify-center text-white">
                  <BabyIcon className="h-8 w-8" />
                  <p className="mt-2 text-lg font-semibold tracking-tight">Baby Camera Feed</p>
                  <p className="text-xs text-white/85">Nursery Room</p>
                </div>
              </div>
              <button
                type="button"
                className="inline-flex h-9 items-center gap-2 rounded-2xl bg-[#f2a7c0] px-4 text-xs font-semibold text-[#3b497a] transition hover:bg-[#eb97b2]"
              >
                <ExpandIcon className="h-4 w-4" />
                Full Screen
              </button>
            </div>
          </MonitorCard>

          <MonitorCard
            title="Motion Alerts"
            icon={<BellIcon className="h-5 w-5" />}
            rightContent={
              <span className="inline-flex items-center gap-1.5 text-[#3f4c84]">
                <span className="h-3 w-3 rounded-full bg-[#f08b2d]" />
                <span>{newAlertsCount} New</span>
              </span>
            }
          >
            <ul className="divide-y divide-[#dbe4f2]">
              {motionAlerts.map((alert) => (
                <li key={alert.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <span
                    className={cn(
                      "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                      alert.tone === "warning"
                        ? "bg-[#f8d7d8] text-[#943242]"
                        : "bg-[#cce6f8] text-[#2f5f8e]",
                    )}
                  >
                    {alert.icon === "warning" ? (
                      <WarningIcon className="h-4 w-4" />
                    ) : alert.icon === "baby" ? (
                      <BabyMiniIcon className="h-4 w-4" />
                    ) : (
                      <BedIcon className="h-4 w-4" />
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
          <MonitorCard
            title="Daily Vitals"
            icon={<HeartWaveIcon className="h-5 w-5" />}
            rightContent={
              <span className="inline-flex items-center gap-1.5 text-[#3f4c84]">
                <BandIcon className="h-4 w-4" />
                <span>Baby&apos;s Band</span>
              </span>
            }
          >
            <div className="grid gap-2.5 sm:grid-cols-3">
              <MetricTile
                icon={<HeartIcon className="h-8 w-8" />}
                iconClassName="text-[#ef4247]"
                value="65"
                label="Heart Rate"
                status="Normal"
              />
              <MetricTile
                icon={<LungsIcon className="h-8 w-8" />}
                iconClassName="text-[#38a169]"
                value="98%"
                label="SpO2"
                status="Normal"
              />
              <MetricTile
                icon={<ThermometerIcon className="h-8 w-8" />}
                iconClassName="text-[#4299e1]"
                value="36.6 deg C"
                label="Temperature"
                status="Normal"
              />
            </div>
          </MonitorCard>

          <MonitorCard title="Environmental Data" icon={<HomeIcon className="h-5 w-5" />}>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <MetricTile
                icon={<ThermometerIcon className="h-8 w-8" />}
                iconClassName="text-[#ed8936]"
                value="22.5 deg C"
                label="Room Temp"
              />
              <MetricTile
                icon={<DropIcon className="h-8 w-8" />}
                iconClassName="text-[#4299e1]"
                value="48%"
                label="Humidity"
              />
            </div>
          </MonitorCard>
        </section>

        <section>
          <MonitorCard title="Heart Rate Tracking" icon={<HeartIcon className="h-5 w-5" />}>
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-base font-bold tracking-tight text-[#1f365f] sm:text-lg">
                  Baby&apos;s Heart Rate - {activeRange === "week" ? "Week" : "24 Hour"} Reading
                </h3>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/patients/babies/${baby.id}/monitoring?range=day`}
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
                    href={`/patients/babies/${baby.id}/monitoring?range=week`}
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
  icon: React.ReactNode;
  rightContent?: React.ReactNode;
  children: React.ReactNode;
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
  icon: React.ReactNode;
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
          <linearGradient id="baby-heart-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#f49eb5" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#f49eb5" stopOpacity="0.04" />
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

        <polygon points={areaPoints} fill="url(#baby-heart-fill)" />
        <polyline points={polylinePoints} fill="none" stroke="#f397b0" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />

        {values.map((value, index) => (
          <circle key={`${labels[index]}-${value}`} cx={xFor(index)} cy={yFor(value)} r="4.5" fill="#ffffff" stroke="#f17395" strokeWidth="2" />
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

function BedIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M4 7.5a1 1 0 0 1 1 1V10h14V8.5a1 1 0 1 1 2 0V17a1 1 0 1 1-2 0v-1.5H5V17a1 1 0 1 1-2 0V8.5a1 1 0 0 1 1-1Zm4.2 1.9a1.9 1.9 0 1 0 0 3.8h2.4a1.9 1.9 0 1 0 0-3.8H8.2Z" />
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

function BandIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M2.8 11.2a1 1 0 1 1 2 0v1.6a1 1 0 1 1-2 0v-1.6Zm16.4 0a1 1 0 1 1 2 0v1.6a1 1 0 1 1-2 0v-1.6ZM7.4 8.7a1 1 0 0 1 1.4.02l1.1 1.15 1.1-2.28a1 1 0 0 1 1.8.03l1.24 2.75.87-1.08a1 1 0 0 1 1.54 1.27l-1.86 2.28a1 1 0 0 1-1.72-.2l-1.01-2.25-.96 1.97a1 1 0 0 1-1.64.25L7.38 10.1a1 1 0 0 1 .02-1.4ZM11 3.8a1 1 0 1 1 2 0v1.6a1 1 0 1 1-2 0V3.8Zm0 14.8a1 1 0 1 1 2 0v1.6a1 1 0 1 1-2 0v-1.6Z" />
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

