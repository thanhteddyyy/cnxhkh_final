export default function Loading() {
  return (
    <main className="min-h-screen w-full px-4 sm:px-6 pt-6 sm:pt-10 pb-12">
      <div
        className="w-full max-w-[1040px] mx-auto"
        aria-busy="true"
        aria-label="Đang tải danh sách bộ câu hỏi"
      >
        <div className="pb-6 border-b border-[var(--border)]">
          <div className="h-8 w-72 max-w-full rounded-md bg-[var(--border)] animate-pulse" />
          <div className="mt-2 h-4 w-56 rounded-md bg-[var(--border)] animate-pulse" />
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 lg:gap-8">
          <div className="space-y-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-16 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)]"
              />
            ))}
          </div>
          <div className="h-96 rounded-xl border border-[var(--border)] bg-[var(--surface)]" />
        </div>
      </div>
    </main>
  );
}
