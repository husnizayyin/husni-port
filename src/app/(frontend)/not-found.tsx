import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, Compass } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { getSiteProfile } from '@/lib/cms';

export default async function NotFoundPage() {
  const profile = await getSiteProfile();

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[var(--p-bg)] text-[var(--p-fg)]">
      <Navbar />
      <main
        id="main-content"
        className="flex flex-1 items-center justify-center px-6 py-28 sm:px-10"
      >
        <div className="mx-auto max-w-xl text-center">
          <div className="inline-flex items-center gap-2 font-mono text-[12px] font-medium uppercase tracking-normal text-[var(--brand-text)]">
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>404 · Page Not Found</span>
          </div>

          <h1 className="mt-4 text-[clamp(34px,4.5vw,48px)] font-medium leading-[1.08] tracking-[-0.04em] text-[var(--p-fg)]">
            Halaman tidak ditemukan.
          </h1>

          <p className="mt-4 text-[15px] leading-[1.7] text-[var(--p-muted)]">
            Tautan yang Anda buka mungkin sudah dipindahkan, diubah alamatnya, atau sudah tidak tersedia. Anda bisa kembali ke beranda atau membaca artikel engineering terbaru.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--p-fg)] px-5 py-2.5 text-[13.5px] font-medium text-[var(--p-bg)] transition-opacity hover:opacity-90"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali ke Beranda</span>
            </Link>

            <Link
              href="/articles"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--p-border)] bg-[var(--p-card)] px-5 py-2.5 text-[13.5px] font-medium text-[var(--p-fg)] transition-colors hover:border-[var(--p-fg)]/40"
            >
              <span>Baca Engineering Articles</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </main>
      <Footer profile={profile} />
    </div>
  );
}
