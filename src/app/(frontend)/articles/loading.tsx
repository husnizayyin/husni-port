import React from 'react';

export default function ArticlesLoading() {
  return (
    <div className="min-h-screen bg-[var(--p-bg)] pb-24 pt-28 sm:pt-32">
      {/* Top animated progress bar */}
      <div className="fixed inset-x-0 top-0 z-[70] h-[2px] overflow-hidden bg-transparent">
        <div className="h-full w-1/2 animate-pulse bg-[#adfa1d]" />
      </div>

      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="h-4 w-32 animate-pulse rounded-full bg-[var(--p-surface)]" />

        <div className="mt-8 border-b border-[var(--p-border)] pb-10">
          <div className="h-14 w-80 max-w-full animate-pulse rounded-2xl bg-[var(--p-surface)]" />
          <div className="mt-4 h-4 w-96 max-w-full animate-pulse rounded-full bg-[var(--p-surface)] opacity-70" />

          <div className="mt-8 flex flex-wrap gap-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-8 w-24 animate-pulse rounded-full bg-[var(--p-surface)]"
              />
            ))}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="overflow-hidden rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)]"
            >
              <div className="aspect-[16/9] w-full animate-pulse bg-[var(--p-surface)]" />
              <div className="space-y-3 p-6">
                <div className="h-3.5 w-32 animate-pulse rounded-full bg-[var(--p-surface)]" />
                <div className="h-6 w-5/6 animate-pulse rounded-lg bg-[var(--p-surface)]" />
                <div className="h-4 w-full animate-pulse rounded-lg bg-[var(--p-surface)] opacity-70" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
