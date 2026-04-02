export default function BabyMonitoringLoading() {
  return (
    <main className="min-h-screen bg-[#cfeefe] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-[1320px] animate-pulse space-y-5">
        <div className="h-28 rounded-[24px] bg-white/70" />
        <div className="grid gap-5 xl:grid-cols-[1.05fr_1fr]">
          <div className="h-[360px] rounded-[26px] bg-white/70" />
          <div className="h-[360px] rounded-[26px] bg-white/70" />
        </div>
        <div className="grid gap-5 xl:grid-cols-2">
          <div className="h-[240px] rounded-[26px] bg-white/70" />
          <div className="h-[240px] rounded-[26px] bg-white/70" />
        </div>
        <div className="h-[420px] rounded-[26px] bg-white/70" />
      </div>
    </main>
  );
}
