export default function ElderDetailsLoading() {
  return (
    <main className="min-h-screen bg-[#cfeefe] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl animate-pulse space-y-5">
        <div className="h-28 rounded-2xl bg-white/70" />
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="h-96 rounded-2xl bg-white/70" />
          <div className="h-72 rounded-2xl bg-white/70" />
        </div>
      </div>
    </main>
  );
}
