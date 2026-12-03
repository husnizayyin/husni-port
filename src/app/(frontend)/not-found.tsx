import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, Compass } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { getSiteProfile } from '@/lib/cms';

export default async function NotFoundPage() {
  const profile = await getSiteProfile();

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-white dark:bg-[#0B0C0F]">
      <Navbar />
      <main
        id="main-content"
        className="flex flex-1 items-center justify-center px-5 py-24 sm:px-8"
      >
        <div className="mx-auto max-w-xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#F4F5F7] px-3.5 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#525660] dark:bg-zinc-900 dark:text-zinc-400">
            <Compass className="h-3.5 w-3.5" />
            <span>404 · Page Not Found</span>
          </div>

          <h1 className="mt-6 font-serif text-[42px] font-medium leading-[1.08] tracking-[-0.02em] text-[#111318] sm:text-[54px] dark:text-white">
            Halaman tidak ditemukan.
          </h1>

          <p className="mt-4 text-[15px] leading-[1.7] text-[#525660] dark:text-zinc-400">
            Tautan yang Anda buka mungkin sudah dipindahkan, diubah alamatnya, atau sudah tidak tersedia. Anda bisa kembali ke beranda atau membaca artikel engineering terbaru.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full bg-[#111318] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#232730] dark:bg-white dark:text-[#111318] dark:hover:bg-zinc-200"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali ke Beranda</span>
            </Link>

            <Link
              href="/articles"
              className="inline-flex items-center gap-2 rounded-full border border-[#E2E5EB] bg-white px-5 py-2.5 text-xs font-medium text-[#111318] transition-colors hover:border-[#111318] dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:border-white"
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
