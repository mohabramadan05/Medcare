export default function ElderMonitoringLoading() {
  return (
    <main className="min-h-screen bg-[#cfeefe] px-4 py-4 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-6xl animate-pulse space-y-4">
        <div className="h-24 rounded-[22px] bg-white/70" />
        <div className="grid gap-4 xl:grid-cols-[1.05fr_1fr]">
          <div className="h-[300px] rounded-[22px] bg-white/70" />
          <div className="h-[300px] rounded-[22px] bg-white/70" />
        </div>
        <div className="grid gap-4 xl:grid-cols-2">
          <div className="h-[200px] rounded-[22px] bg-white/70" />
          <div className="h-[200px] rounded-[22px] bg-white/70" />
        </div>
        <div className="h-[360px] rounded-[22px] bg-white/70" />
      </div>
    </main>
  );
}
