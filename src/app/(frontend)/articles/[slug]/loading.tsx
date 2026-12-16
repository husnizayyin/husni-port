import React from 'react';

export default function ArticleDetailLoading() {
  return (
    <div className="min-h-screen bg-[var(--p-bg)] pb-24 pt-28 sm:pt-32">
      {/* Top animated progress bar */}
      <div className="fixed inset-x-0 top-0 z-[70] h-[2px] overflow-hidden bg-transparent">
        <div className="h-full w-2/3 animate-pulse bg-[#adfa1d]" />
      </div>

      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Sidebar TOC Skeleton */}
          <div className="hidden space-y-4 lg:col-span-3 lg:block">
            <div className="h-4 w-24 animate-pulse rounded-full bg-[var(--p-surface)]" />
            <div className="h-3.5 w-36 animate-pulse rounded-full bg-[var(--p-surface)] opacity-70" />
            <div className="mt-8 space-y-2.5 border-t border-[var(--p-border)] pt-6">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="h-3.5 w-4/5 animate-pulse rounded-full bg-[var(--p-surface)] opacity-60"
                />
              ))}
            </div>
          </div>

          {/* Right Article Content Skeleton */}
          <div className="space-y-6 lg:col-span-9">
            <div className="space-y-3">
              <div className="h-10 w-11/12 animate-pulse rounded-xl bg-[var(--p-surface)]" />
              <div className="h-10 w-3/4 animate-pulse rounded-xl bg-[var(--p-surface)]" />
            </div>
            <div className="space-y-2">
              <div className="h-4 w-full animate-pulse rounded-full bg-[var(--p-surface)] opacity-70" />
              <div className="h-4 w-5/6 animate-pulse rounded-full bg-[var(--p-surface)] opacity-70" />
            </div>
            <div className="aspect-[16/9] w-full animate-pulse rounded-2xl border border-[var(--p-border)] bg-[var(--p-surface)]" />
            <div className="space-y-3 pt-4">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-4 w-full animate-pulse rounded-full bg-[var(--p-surface)] opacity-60"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
