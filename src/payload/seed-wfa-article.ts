import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { getPayload, type Payload } from 'payload';
import { slugify } from '../lib/slugify';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

interface SeedImage {
  src: string;
  alt: string;
  caption: string;
}

interface SeedCodeBlock {
  filename: string;
  language: string;
  snippet: string;
}

interface SeedSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  quote?: string;
  images?: SeedImage[];
  code?: SeedCodeBlock;
}

export const WFA_ARTICLE_SEED = {
  title:
    'Dari WFO ke Kerja dari Mana Saja: Cerita Jujur Jadi Software Engineer Remote untuk Agensi Singapura',
  slug: 'dari-kubikel-wfo-ke-wfa-software-engineer-remote-singapura',
  subtitle:
    'Pengalaman saya, Husni Zayyin Ansori, keluar dari rutinitas ngantor 9-to-5 untuk kerja WFA bareng Archangel Digital Studios Singapura—mulai dari ngurus Next.js sampai Cloudflare, pusingnya adaptasi Singlish, hingga cara menjaga ritme kerja remote tetap rapi.',
  excerpt:
    'Kerja WFA untuk agensi Singapura bukan soal pamer laptop di tempat liburan. Ini cerita realistis saya soal alasan ninggalin kantor, tech stack yang dipakai di produksi, kagetnya dengar Singlish di call pertama, sampai 7 produk nyata yang lahir dari kerja remote.',
  category: 'Full-Stack & DevOps',
  publishedAt: '04 Dec 2026',
  publishedIso: '2026-12-04',
  readTime: '14 min read',
  featured: true,
  accent: '#111318',
  liveUrl: 'https://www.husnizayn.com',
  liveDomain: 'husnizayn.com',
  liveCtaLabel: 'Lihat Portofolio & Lab Produksi',
  heroImage: {
    localPath: '/articles/wfo-to-wfa-singapore/hero-sam-ratulangi-manado.jpg',
    alt: 'Husni Zayyin Ansori menjalani gaya kerja Work From Anywhere (WFA) sebagai Software Engineer remote untuk agensi Archangel Digital Studios Singapura',
    caption:
      'Esensi WFA buat saya sederhana: di mana pun lagi berada—di rumah, kafe, atau lagi di perjalanan—selama laptop dan internet aman, kerjaan produksi tetap jalan tanpa kendala.',
  },
  tags: [
    'Remote Work',
    'Work From Anywhere',
    'Archangel Digital Studio',
    'Karir Software Engineer',
    'Next.js',
    'React',
    'Flutter',
    'PostgreSQL',
    'Shopify',
    'Wix Headless',
    'DevOps',
    'Cloudflare',
  ],
  seo: {
    metaTitle:
      'Dari WFO ke WFA: Pengalaman Software Engineer Remote di Agensi Singapura | Husni Zayyin Ansori',
    metaDescription:
      'Cerita jujur Husni Zayyin Ansori kerja WFA di Archangel Digital Studios Singapura: arsitektur Next.js, Flutter, Shopify, Cloudflare, adaptasi Singlish, dan alur kerja remote.',
    keywords: [
      'Software Engineer Remote Singapura',
      'Transisi WFO ke WFA',
      'Archangel Digital Studios',
      'Husni Zayyin Ansori',
      'Next.js Cloudflare PostgreSQL',
      'Shopify Wix Headless Singapore',
      'Remote Engineering Workflow',
    ],
    metaImage: 'https://husnizayn.com/assets/wfo-to-wfa-singapore/og-remote-engineer-singapore.jpg',
  },
  keyTakeaways: [
    'Kerja dari mana saja (WFA) bikin kita punya kendali penuh atas waktu, tapi syaratnya disiplin kerja dan komunikasi tertulis harus jauh lebih rapi dibanding pas ngantor.',
    'Di agensi Singapura, kita nggak bisa cuma pegang satu tool—klien punya kebutuhan beda-beda, jadi saya terbiasa menggabungkan Next.js, React, Flutter, PostgreSQL, Shopify, Wix Headless, DevOps, dan Cloudflare.',
    'Tantangan terberat buat saya justru bukan coding, tapi adaptasi bahasa Inggris yang cepat campur Singlish serta budaya kerja Singapura yang super to-the-point.',
    'Workflow berbasis update tertulis, Pull Request yang jelas, preview URL otomatis, dan jam overlap yang terukur bikin kerja remote jauh lebih tenang tanpa harus sering-sering meeting.',
  ],
  sections: [
    {
      heading: 'Kenapa Saya Memilih Keluar dari Rutinitas Ngantor (WFO)?',
      paragraphs: [
        'Beberapa tahun kerja Work From Office (WFO) bikin saya sadar satu hal yang lama-lama terasa makin mahal: waktu yang habis di jalan. Di kota besar, dua sampai tiga jam sehari bisa hilang begitu saja cuma buat berangkat ke kantor dan pulang lagi. Sampai di meja kerja, kepala kadang sudah capek duluan sebelum sempat buka editor kode.',
        'Yang bikin makin terasa berat bukan cuma macetnya, tapi pola kerja 09.00–18.00 yang sering kali lebih menghargai siapa yang kelihatan duduk di kantor dibanding apa yang benar-benar selesai. Dari delapan atau sembilan jam di kantor, waktu fokus yang benar-benar tenang buat mikirin arsitektur kode sering kali cuma dua sampai tiga jam. Sisanya kepotong meeting dadakan, obrolan sambil lalu yang sebenernya cukup satu chat di Slack, atau gangguan kecil yang bikin fokus pecah dan butuh waktu lama buat balik lagi ke *flow*.',
        'Dari situ saya punya dua target jelas. Pertama, saya pengen punya kebebasan penuh atas waktu saya sendiri. Saya mau bisa atur kapan jam paling enak buat ngoding fitur berat, kapan istirahat, dan tetap bisa kerja dari mana saja tanpa harus terikat satu kursi di kubikel kantor. Mau lagi di rumah, lagi mudik, atau lagi di perjalanan ke luar kota, selama laptop di tas dan koneksi aman, kerjaan harus tetap bisa beres.',
        'Target kedua adalah cari pengalaman kerja di level internasional. Saya penasaran gimana rasanya kerja bareng tim luar negeri, ngadepin standar klien global, dan lihat sendiri seberapa siap skill teknis saya di pasar yang lebih kompetitif. Kesempatan itu akhirnya datang saat saya bergabung secara remote dengan **Archangel Digital Studios**, sebuah agensi digital di Singapura. Di sinilah perjalanan WFA saya benar-benar dimulai—dan ternyata realitanya jauh lebih seru, tapi juga jauh lebih menantang dari yang saya bayangkan di awal.',
      ],
      images: [
        {
          src: '/articles/wfo-to-wfa-singapore/remote-workstation-anywhere-setup.jpg',
          alt: 'Setup kerja ringan Software Engineer WFA dengan laptop, koneksi tethering, dan terminal yang siap dipakai bekerja dari mana saja untuk klien Singapura',
          caption:
            'Gambar 1 — Prinsip setup WFA saya: semua environment kerja harus ringan, reproducible pakai Docker, dan tidak bergantung pada jaringan atau perangkat kantor.',
        },
      ],
    },
    {
      heading: 'Main Banyak Stack Sekaligus: Dari Next.js sampai Cloudflare',
      paragraphs: [
        'Kerja di agensi digital Singapura itu beda jauh sama kerja di perusahaan produk yang cuma fokus di satu aplikasi selama bertahun-tahun. Di agensi, tiap bulan klien yang masuk bisa punya masalah bisnis yang sama sekali berbeda. Ada klien yang butuh web portal konten dengan SEO kuat, ada bisnis F&B yang butuh sistem pesan katering ratusan boks per hari, ada juga yang butuh aplikasi mobile sekaligus web admin yang gampang dipakai tim marketing mereka.',
        'Artinya, saya nggak bisa jadi engineer yang fanatik sama satu framework saja. Kita harus pragmatis: pilih alat yang paling masuk akal buat bisnis klien, lalu pastikan semuanya nyambung rapi di produksi. Ini gambaran bagaimana saya memakai dan menggabungkan tech stack harian saya buat proyek-proyek klien:',
      ],
      bullets: [
        '**Next.js & React untuk web yang ngebut dan ramah SEO**: Untuk website publik, direktori, atau portal konten, Next.js App Router jadi andalan utama. Saya banyak pakai Server Components, ISR (Incremental Static Regeneration), dan `generateMetadata()` dinamis supaya halaman cepat dibuka dan preview link-nya rapi pas dibagikan ke WhatsApp atau LinkedIn. Di level React, saya jaga supaya komponen klien (`use client`) dipakai seperlunya saja biar bundle tetap ramping.',
        '**Flutter untuk aplikasi mobile lintas platform**: Saat klien butuh aplikasi Android dan iOS sekaligus dengan tim yang ramping, Flutter jadi jalan paling masuk akal. Saya biasakan pisah lapisan UI, logic, dan data dengan state management yang jelas supaya aplikasi tetap halus dipakai, gampang dites, dan nggak bikin pusing pas harus nambah fitur baru.',
        '**PostgreSQL untuk urusan data yang serius**: Untuk data yang punya relasi jelas—kayak katalog edukasi, jadwal acara, data member, sampai backend Payload CMS—PostgreSQL selalu jadi pilihan utama. Desain tabel yang rapi, indexing di kolom yang sering di-query, dan migrasi yang aman itu wajib, apalagi kalau website klien tiba-tiba dapat lonjakan trafik pas lagi jalanin promo.',
        '**Shopify untuk e-commerce F&B dan katering**: Klien F&B di Singapura punya kebutuhan unik: customer harus bisa pilih tanggal kirim, jam pengantaran (*time-slot*), minimal order katering, sampai variasi menu tambahan. Daripada bikin sistem checkout dan payment gateway dari nol yang risikonya gede, saya bangun kustomisasi di atas Shopify Liquid, Online Store 2.0, dan AJAX Cart API. Hasilnya, frontend bisa custom sesuai brand, tapi keamanan transaksi dan dashboard operasional klien tetap ditopang penuh oleh Shopify.',
        '**Wix Headless saat tim klien butuh kelola konten sendiri**: Nggak semua klien punya tim IT setelah proyek selesai. Dengan Wix Headless dan Velo API, saya bisa tetap bikin tampilan depan yang super kencang pakai Next.js/React, sementara tim bisnis klien tetap bebas edit katalog, jadwal, atau konten harian dari dashboard Wix yang sudah mereka kuasai.',
        '**DevOps biar rilis nggak bikin deg-degan**: Pas kerja remote, kita nggak boleh ngandelin deploy manual dari laptop. Semua proyek saya biasakan jalan lewat Git workflow yang rapi, typecheck otomatis, dan *preview deployment* per branch di Vercel atau Docker. Jadi tiap kali fitur selesai, saya tinggal kasih satu link preview ke PM atau klien di Singapura buat langsung dicoba.',
        '**Cloudflare buat ngebutin aset dan jaga origin**: Untuk urusan DNS, caching di edge, proteksi trafik aneh-aneh, sampai nyimpen gambar dan file media, saya pakai ekosistem Cloudflare termasuk Workers dan Cloudflare R2. Pindahin media ke R2 itu ngebantu banget—biaya egress jauh lebih hemat, server aplikasi nggak terbebani urusan file statis, dan loading halaman di Singapura maupun Indonesia jadi jauh lebih cepat.',
      ],
      images: [
        {
          src: '/articles/wfo-to-wfa-singapore/multi-stack-edge-architecture.png',
          alt: 'Arsitektur produksi multi-stack yang menghubungkan Next.js, React, Flutter, PostgreSQL, Shopify, Wix Headless, dan Cloudflare R2 untuk klien Singapura',
          caption:
            'Gambar 2 — Gambaran besar arsitektur yang biasa saya rakit: Cloudflare di lapisan terdepan, terhubung ke Next.js, layanan headless, PostgreSQL, dan Shopify.',
        },
      ],
    },
    {
      heading: 'Hasil Kerja Nyata: 7 Produk yang Lahir dari Kerja Remote',
      paragraphs: [
        'Buat saya, bukti paling jujur kalau kerja remote itu efektif bukan dari seberapa keren teori produktivitasnya, tapi dari produk nyata yang benar-benar live dan dipakai orang setiap hari. Selama kerja remote bareng Archangel Digital Studios dan ngoprek proyek pribadi, ini beberapa hasil kerja yang paling berkesan buat saya:',
        'Di kategori **edukasi dan asuransi/perencanaan pensiun**, saya ikut membangun **[RetireWell](https://retirewell.com.sg)**—sebuah platform direktori event, aktivitas *active ageing*, dan informasi layanan untuk kalangan senior dan keluarganya di Singapura. Di sini tantangan terbesarnya ada di struktur data acara yang dinamis dan optimasi SEO biar mudah ditemukan di Google Singapura. Masih di dunia edukasi, saya juga mengerjakan **EduVisor**, platform pencarian dan panduan pendidikan yang fokus pada pengalaman pencarian cepat dan antarmuka yang bersih.',
        'Untuk kebutuhan **booking dan sistem keanggotaan (member)**, saya mengerjakan portal **[SGAT](https://www.sgat.org.sg/)**. Proyek ini ngajarin saya banyak soal bagaimana menerjemahkan alur operasional komunitas dan institusi di dunia nyata—mulai dari pendaftaran anggota sampai alur pemesanan jadwal layanan—menjadi sistem web yang rapi dan gampang dipakai staf maupun pengunjung.',
        'Pindah ke sektor **e-commerce F&B di atas Shopify**, ada dua proyek produksi yang sangat mengasah logika bisnis saya: **[Delish](https://delish.sg)** yang dirancang buat pengalaman pesan katering berdasarkan jenis acara (*occasion*), serta **[Tora](https://delivery.toratoratora.sg)** yang fokus pada alur pemesanan *bento* dan *delivery* katering di Singapura. Di dua proyek ini, detail kecil kayak validasi jam kirim dan kecepatan keranjang belanja benar-benar menentukan apakah customer jadi checkout atau kabur.',
        'Di ranah **mobile app dan direktori keluarga**, saya terlibat membangun **[Parent Guide](https://parentguide.sg)**, platform yang membantu orang tua di Singapura mencari program belajar dan aktivitas anak dengan cepat dari genggaman. Lalu semua pelajaran teknis, eksperimen arsitektur Payload CMS, setup SEO, sampai catatan lapangan dari proyek-proyek itu saya kumpulkan dan uji coba langsung di taman bermain pribadi saya, **[husnizayn.com](https://www.husnizayn.com)**.',
      ],
      images: [
        {
          src: '/articles/wfo-to-wfa-singapore/portfolio-production-showcase.jpg',
          alt: 'Showcase 7 proyek produksi hasil kerja remote: RetireWell, EduVisor, SGAT, Delish, Tora Delivery, Parent Guide, dan husnizayn.com',
          caption:
            'Gambar 3 — Tujuh produk nyata lintas bidang yang saya kerjakan secara remote: dari edukasi, booking member, F&B Shopify, sampai lab pribadi.',
        },
      ],
    },
    {
      heading: 'Culture Shock Terberat: Kaget Dengar Singlish dan Ritme Kerja yang Super Cepat',
      paragraphs: [
        'Kalau ditanya apa bagian tersusah di enam bulan pertama kerja remote untuk agensi Singapura, jawabannya bukan error database atau integrasi API yang macet. Bagian yang paling bikin deg-degan justru **bahasa dan budaya komunikasi**.',
        'Sebelumnya saya merasa bahasa Inggris saya lumayan aman karena tiap hari baca dokumentasi Next.js, nonton video teknis di YouTube, dan baca diskusi di GitHub. Tapi begitu masuk meeting pertama bareng tim dan klien di Singapura, saya baru sadar kalau bahasa Inggris di buku pelajaran itu beda jauh sama bahasa Inggris di dunia kerja Singapura. Mereka ngomong cepat, singkat, padat, dan banyak diselipi **Singlish**.',
        'Kalimat kayak *"This one can or not?"*, *"Later we KIV first lah"*, *"Staging side already settle?"*, atau *"Help me chase this one"* keluar begitu saja di tengah bahasan teknis. Di bulan-bulan awal, kepala rasanya kerja dua kali lipat: setengah mikirin solusi kodingannya, setengah lagi nebak maksud aksen dan istilah pendek yang barusan lewat. Pernah ada fase saya malu buat minta mereka ulang kalimat karena takut kelihatan nggak paham, eh ujung-ujungnya malah bikin salah paham kecil di detail fitur.',
        'Selain soal bahasa, *culture shock* kedua adalah **gaya komunikasi tim Singapura yang sangat to-the-point**. Kalau di banyak kantor di Indonesia kita terbiasa membungkus kritik dengan basa-basi panjang supaya nggak enak hati, di sana mereka langsung ke inti masalah. Kalau ada bug, *edge case* yang kelewat, atau jadwal yang meleset, mereka langsung bilang apa adanya saat itu juga—bukan buat nyalahin secara personal, tapi biar masalahnya cepat beres dan proyek tetap jalan.',
        'Butuh waktu sekitar tiga sampai enam bulan buat saya benar-benar nyaman dan nggak lagi tegang sebelum call. Ada tiga kebiasaan sederhana yang akhirnya jadi penyelamat saya. Pertama, tiap selesai meeting, saya selalu tulis ulang poin kesepakatannya di Slack (*scope*, prioritas, dan hasil yang diharapkan) supaya nggak ada lagi salah tangkap gara-gara aksen. Kedua, saya belajar buang gengsi buat konfirmasi langsung di tengah call—cukup bilang santai, *"Just to be 100% sure, do you mean X or Y?"*—dan ternyata tim Singapura justru jauh lebih senang sama engineer yang rajin memastikan daripada yang diam tapi hasilnya meleset. Ketiga, saya membiasakan kirim video Loom 2–3 menit plus penjelasan tertulis tiap kali demo fitur. Begitu komunikasi digeser ke format asinkronus yang rapi, kendala bahasa hampir hilang total dan ritme kerja jadi jauh lebih santai.',
      ],
      quote:
        'Di kerja remote lintas negara, diam karena malu bahasa Inggris belum sempurna itu jauh lebih berisiko daripada bertanya ulang pakai kalimat sederhana. Yang tim butuhkan itu kejelasan kerjaan, bukan aksen bule.',
      images: [
        {
          src: '/articles/wfo-to-wfa-singapore/async-pr-loom-workflow.png',
          alt: 'Contoh alur komunikasi asinkronus kerja remote menggunakan Pull Request rapi, link preview Vercel, dan video demo Loom untuk tim Singapura',
          caption:
            'Gambar 4 — Mengurangi meeting yang tidak perlu: setiap Pull Request saya lengkapi ringkasan perubahan, screenshot/video singkat, dan link preview yang bisa langsung dites.',
        },
      ],
    },
    {
      heading: 'Guideline & Diagram Alur Kerja Remote: Cara Saya Jaga Ritme Harian',
      paragraphs: [
        'Salah satu jebakan terbesar kerja WFA adalah jam kerja yang jadi kabur. Enaknya kerja bareng Singapura, beda waktunya tipis banget—cuma 1 jam dari WIB (dan sama persis kalau lagi di zona WITA). Tapi justru karena jamnya dekat, kalau kita nggak bikin aturan main sendiri, kita bisa kejebak mantengin Slack dari pagi sampai malam tanpa pernah benar-benar fokus ngoding.',
        'Supaya saya tetap bisa kerja dari mana saja dengan tenang sementara tim di Singapura selalu tahu progres tanpa harus nanya-nanya, saya pakai alur kerja (*guideline*) harian seperti di diagram Mermaid berikut:',
      ],
      code: {
        filename: 'remote-wfa-engineering-workflow.mmd',
        language: 'mermaid',
        snippet: `flowchart TD
    A["08:30 SGT / 07:30 WIB - Cek Slack, Email & Log Produksi"] --> B{"Ada Bug Mendesak atau Blocker Klien?"}
    B -- "Ya (Prioritas Tinggi)" --> C["Reproduksi di Local / Staging + Bikin Hotfix Branch"]
    C --> D["CI Otomatis: Typecheck, Lint & Preview Deploy"]
    D --> E["Kirim Update Singkat di Slack + Link Preview"]
    B -- "Tidak" --> F["09:30 - 12:30 SGT: Jam Fokus / Deep Work (Tanpa Meeting)"]
    F --> G["Ngoding Fitur (Next.js / Flutter / Shopify / PostgreSQL)"]
    G --> H["Tulis Catatan Singkat kalau Ada Perubahan Skema DB / API"]
    H --> I["Buka Pull Request + Video Demo 2 Menit + Checklist Tes"]
    I --> J["14:00 - 16:00 SGT: Jam Overlap bareng Tim Singapura"]
    J --> K["Diskusi Singkat <= 15 Menit / UAT Klien di Preview URL"]
    K --> L{"Sudah Oke untuk Naik ke Produksi?"}
    L -- "Ada Revisi" --> G
    L -- "Oke" --> M["Merge ke Main -> Auto Deploy Vercel / Cloudflare Edge"]
    M --> N["Cek Pasca-Rilis: Log, Speed & Metadata SEO"]
    N --> O["17:30 SGT: Kirim Update EOD (Selesai, Besok, Kendala) -> Tutup Laptop"]`,
      },
      bullets: [
        '**Tulis dulu sebelum ngajak call**: Kalau ada masalah teknis, biasakan tulis kronologi singkatnya di chat beserta 1–2 opsi solusi. Sering banget urusannya kelar dalam 5 menit lewat teks tanpa perlu buka Zoom.',
        '**Selalu kasih link preview**: Jangan suruh PM atau klien membayangkan perubahan dari screenshot statis doang. Preview URL otomatis per branch bikin proses review jauh lebih cepat dan minim drama.',
        '**Jaga jam fokus pagi hari**: Minimal 3 jam di pagi hari saya pakai khusus buat ngoding tanpa buka chat terus-terusan. Balas chat dalam 10 detik nggak ada gunanya kalau fitur utama malah telat atau penuh bug.',
        '**Update penutup harian (EOD) yang singkat**: Sebelum tutup laptop sore hari, kirim tiga poin saja: apa yang beres hari ini, apa rencana besok, dan apakah ada hal yang nunggu jawaban orang lain. Kebiasaan kecil ini yang bikin tim percaya penuh meskipun kita nggak pernah ketemu tatap muka di kantor.',
      ],
      images: [
        {
          src: '/articles/wfo-to-wfa-singapore/cloudflare-vercel-cicd.png',
          alt: 'Alur CI/CD otomatis memakai GitHub, Vercel Preview Deployment, Neon PostgreSQL, dan Cloudflare R2 untuk rilis produksi tanpa downtime',
          caption:
            'Gambar 5 — Otomatisasi rilis bikin kerja dari mana saja jauh lebih aman: setiap merge dicek otomatis sebelum live ke pengguna di Singapura.',
        },
      ],
    },
    {
      heading: 'Di Balik Bebasnya Kerja dari Mana Saja',
      paragraphs: [
        'Setelah cukup lama menjalani pola WFA buat agensi Singapura, satu hal yang makin jelas buat saya: kebebasan tempat dan waktu itu bukan berarti kerja jadi lebih santai atau seenaknya. Justru sebaliknya, karena nggak ada atasan yang duduk di sebelah meja, seluruh tanggung jawab ada di pundak kita sendiri.',
        'Kita sendiri yang harus pintar bagi waktu, siapin koneksi cadangan kalau lagi kerja di luar rumah, mau jujur dan cepat komunikasi kalau ada kendala bahasa, dan terus jaga standar teknis biar tetap bisa lompat mulus dari Next.js, React, Flutter, Shopify, Wix Headless, PostgreSQL, sampai DevOps dan Cloudflare.',
        'Tapi kalau ditanya apakah semua proses adaptasi yang bikin pusing di awal itu sepadan? Jawabannya jelas iya. Begitu sistem kerjanya sudah ketemu ritmenya, kita dapat dua hal terbaik sekaligus: pengalaman ngerjain proyek nyata berstandar internasional, dan kebebasan penuh atas hidup serta waktu kita sendiri—di mana pun kita lagi berada.',
      ],
    },
  ] as SeedSection[],
};

function makeTextNode(text: string, format = 0) {
  return {
    type: 'text',
    detail: 0,
    format,
    mode: 'normal',
    style: '',
    text,
    version: 1,
  };
}

function makeLinkNode(label: string, url: string, bold = false) {
  return {
    type: 'link',
    id: crypto.randomUUID(),
    direction: 'ltr',
    format: '',
    indent: 0,
    version: 3,
    fields: {
      linkType: 'custom',
      newTab: true,
      url,
    },
    children: [makeTextNode(label, bold ? 1 : 0)],
  };
}

function parseInlineNodes(input: string, inheritedFormat = 0): Record<string, unknown>[] {
  const nodes: Record<string, unknown>[] = [];
  const tokenRegex =
    /\*\*\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)\*\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|\*\*([^*]+)\*\*|\*([^*\n]+)\*|`([^`]+)`/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(makeTextNode(input.slice(lastIndex, match.index), inheritedFormat));
    }

    if (match[1] && match[2]) {
      nodes.push(makeLinkNode(match[1], match[2], true));
    } else if (match[3] && match[4]) {
      nodes.push(makeLinkNode(match[3], match[4], Boolean(inheritedFormat & 1)));
    } else if (match[5]) {
      nodes.push(...parseInlineNodes(match[5], inheritedFormat | 1));
    } else if (match[6]) {
      nodes.push(...parseInlineNodes(match[6], inheritedFormat | 2));
    } else if (match[7]) {
      nodes.push(makeTextNode(match[7], inheritedFormat | 16));
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < input.length) {
    nodes.push(makeTextNode(input.slice(lastIndex), inheritedFormat));
  }

  return nodes.length > 0 ? nodes : [makeTextNode(input, inheritedFormat)];
}

function getMimeType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.webp') return 'image/webp';
  if (ext === '.svg') return 'image/svg+xml';
  return 'application/octet-stream';
}

async function ensureLocalImageUploaded(
  payload: Payload,
  localPublicPath: string,
  alt: string,
  caption?: string
): Promise<number | undefined> {
  const cleanFilename = localPublicPath
    .replace(/^\/+/, '')
    .replace(/^articles\//, '')
    .replace(/\//g, '-');

  const existing = await payload.find({
    collection: 'media',
    where: { filename: { equals: cleanFilename } },
    limit: 1,
  });
  if (existing.docs[0]) {
    return existing.docs[0].id;
  }

  const absPath = path.resolve(process.cwd(), 'public', localPublicPath.replace(/^\/+/, ''));
  if (!fs.existsSync(absPath)) {
    console.warn(`  [warn] Local image not found at ${absPath}`);
    return undefined;
  }

  const buffer = fs.readFileSync(absPath);
  const mimetype = getMimeType(absPath);
  console.log(`  Uploading ${localPublicPath} -> R2 (${cleanFilename})...`);
  const created = await payload.create({
    collection: 'media',
    data: {
      alt: alt || cleanFilename,
      caption: caption || undefined,
    },
    file: {
      data: buffer,
      mimetype,
      name: cleanFilename,
      size: buffer.length,
    },
  });
  return created.id;
}

export async function buildWfaLexicalContent(payload?: Payload) {
  const children: { type: string; version: number; [k: string]: unknown }[] = [];

  for (const sec of WFA_ARTICLE_SEED.sections) {
    children.push({
      type: 'heading',
      tag: 'h2',
      direction: 'ltr',
      format: '',
      indent: 0,
      version: 1,
      children: [makeTextNode(sec.heading)],
    });

    for (const p of sec.paragraphs) {
      children.push({
        type: 'paragraph',
        direction: 'ltr',
        format: '',
        indent: 0,
        textFormat: 0,
        textStyle: '',
        version: 1,
        children: parseInlineNodes(p),
      });
    }

    if (sec.quote) {
      children.push({
        type: 'quote',
        direction: 'ltr',
        format: '',
        indent: 0,
        version: 1,
        children: parseInlineNodes(sec.quote),
      });
    }

    if (sec.code) {
      children.push({
        type: 'block',
        format: '',
        version: 2,
        fields: {
          id: crypto.randomUUID(),
          blockName: '',
          blockType: 'codeBlock',
          filename: sec.code.filename,
          language: sec.code.language,
          snippet: sec.code.snippet,
        },
      });
    }

    if (sec.bullets && sec.bullets.length > 0) {
      children.push({
        type: 'list',
        listType: 'bullet',
        tag: 'ul',
        start: 1,
        direction: 'ltr',
        format: '',
        indent: 0,
        version: 1,
        children: sec.bullets.map((b, idx) => ({
          type: 'listitem',
          value: idx + 1,
          direction: 'ltr',
          format: '',
          indent: 0,
          version: 1,
          children: parseInlineNodes(b),
        })),
      });
    }

    if (sec.images && sec.images.length > 0) {
      for (const img of sec.images) {
        const mediaId =
          payload && img.src.startsWith('/')
            ? await ensureLocalImageUploaded(payload, img.src, img.alt, img.caption)
            : undefined;
        children.push({
          type: 'block',
          format: '',
          version: 2,
          fields: {
            id: crypto.randomUUID(),
            blockName: '',
            blockType: 'articleImage',
            ...(mediaId ? { media: mediaId } : {}),
            externalUrl: img.src,
            alt: img.alt,
            caption: img.caption,
          },
        });
      }
    }
  }

  return {
    root: {
      type: 'root',
      children,
      direction: 'ltr' as const,
      format: '' as const,
      indent: 0,
      version: 1,
    },
  };
}

async function ensureHeroMediaUploaded(
  payload: Payload,
  localPublicPath: string,
  alt: string,
  caption: string
): Promise<number | undefined> {
  const filename = 'wfo-to-wfa-singapore-hero-sam-ratulangi-manado.jpg';
  const existing = await payload.find({
    collection: 'media',
    where: { filename: { equals: filename } },
    limit: 1,
  });
  if (existing.docs[0]) {
    return existing.docs[0].id;
  }

  const absPath = path.resolve(process.cwd(), 'public', localPublicPath.replace(/^\/+/, ''));
  if (!fs.existsSync(absPath)) {
    console.warn(`  [warn] Hero image not found at ${absPath}`);
    return undefined;
  }

  const buffer = fs.readFileSync(absPath);
  console.log(`  Uploading ${localPublicPath} -> R2 (${filename})...`);
  const created = await payload.create({
    collection: 'media',
    data: {
      alt,
      caption,
    },
    file: {
      data: buffer,
      mimetype: 'image/jpeg',
      name: filename,
      size: buffer.length,
    },
  });
  return created.id;
}

async function ensureCategory(payload: Payload, name: string): Promise<number> {
  const slug = slugify(name);
  const existing = await payload.find({
    collection: 'categories',
    where: { slug: { equals: slug } },
    limit: 1,
  });
  if (existing.docs[0]) return existing.docs[0].id;

  const created = await payload.create({
    collection: 'categories',
    data: {
      name,
      slug,
      meta: {
        title: `${name} — Engineering Articles | Husni Zayyin Ansori`,
        description: `Explore ${name} articles and production architecture breakdowns by Husni Zayyin Ansori.`,
      },
    },
  });
  return created.id;
}

async function ensureTag(
  payload: Payload,
  name: string,
  defaultOgId?: number
): Promise<number> {
  const cleaned = name.trim();
  const slug = slugify(cleaned);
  const existing = await payload.find({
    collection: 'tags',
    where: { slug: { equals: slug } },
    limit: 1,
  });
  if (existing.docs[0]) return existing.docs[0].id;

  const description = `Production engineering articles, architecture case studies, and technical notes tagged with ${cleaned} by Husni Zayyin Ansori.`;
  const created = await payload.create({
    collection: 'tags',
    data: {
      name: cleaned,
      slug,
      description,
      meta: {
        title: `${cleaned} Articles & Engineering Notes | Husni Zayyin Ansori`,
        description: description.slice(0, 158),
        ...(defaultOgId ? { image: defaultOgId } : {}),
      },
    },
  });
  console.log(`  + Created new Tag: "${cleaned}" (/articles/tag/${slug})`);
  return created.id;
}

async function seedWfaArticle() {
  console.log('Connecting to PostgreSQL via Payload...');
  const { default: configPromise } = await import('../payload.config');
  const payload = await getPayload({ config: configPromise });

  const heroMediaId = await ensureHeroMediaUploaded(
    payload,
    WFA_ARTICLE_SEED.heroImage.localPath,
    WFA_ARTICLE_SEED.heroImage.alt,
    WFA_ARTICLE_SEED.heroImage.caption
  );

  const defaultOgRes = await payload.find({
    collection: 'media',
    where: { filename: { equals: 'og-image.jpg' } },
    limit: 1,
  });
  const defaultOgId = defaultOgRes.docs[0]?.id;

  const categoryId = await ensureCategory(payload, WFA_ARTICLE_SEED.category);
  const tagIds = Array.from(
    new Set(
      await Promise.all(
        WFA_ARTICLE_SEED.tags.map((tag) => ensureTag(payload, tag, defaultOgId))
      )
    )
  );

  const lexicalContent = await buildWfaLexicalContent(payload);

  const existing = await payload.find({
    collection: 'articles',
    where: { slug: { equals: WFA_ARTICLE_SEED.slug } },
    limit: 1,
    draft: true,
  });

  const data = {
    slug: WFA_ARTICLE_SEED.slug,
    title: WFA_ARTICLE_SEED.title,
    subtitle: WFA_ARTICLE_SEED.subtitle,
    excerpt: WFA_ARTICLE_SEED.excerpt,
    category: categoryId,
    publishedAt: WFA_ARTICLE_SEED.publishedAt,
    publishedIso: WFA_ARTICLE_SEED.publishedIso,
    readTime: WFA_ARTICLE_SEED.readTime,
    featured: WFA_ARTICLE_SEED.featured,
    accent: WFA_ARTICLE_SEED.accent,
    liveUrl: WFA_ARTICLE_SEED.liveUrl,
    liveDomain: WFA_ARTICLE_SEED.liveDomain,
    liveCtaLabel: WFA_ARTICLE_SEED.liveCtaLabel,
    heroImage: {
      ...(heroMediaId ? { media: heroMediaId } : {}),
      url: WFA_ARTICLE_SEED.heroImage.localPath,
      alt: WFA_ARTICLE_SEED.heroImage.alt,
      caption: WFA_ARTICLE_SEED.heroImage.caption,
    },
    tags: tagIds,
    keyTakeaways: WFA_ARTICLE_SEED.keyTakeaways.map((point) => ({ point })),
    content: lexicalContent,
    meta: {
      title: WFA_ARTICLE_SEED.seo.metaTitle,
      description: WFA_ARTICLE_SEED.seo.metaDescription,
      ...(heroMediaId || defaultOgId ? { image: heroMediaId || defaultOgId } : {}),
    },
    _status: 'published' as const,
  };

  if (existing.docs[0]) {
    await payload.update({
      collection: 'articles',
      id: existing.docs[0].id,
      data,
    });
    console.log(`✅ Updated existing article [${WFA_ARTICLE_SEED.slug}] (id=${existing.docs[0].id})`);
  } else {
    const created = await payload.create({
      collection: 'articles',
      data,
    });
    console.log(`✅ Created new article [${WFA_ARTICLE_SEED.slug}] (id=${created.id})`);
  }

  process.exit(0);
}

const isDirectRun =
  typeof process !== 'undefined' &&
  process.argv[1] &&
  process.argv[1].endsWith('seed-wfa-article.ts');

if (isDirectRun) {
  seedWfaArticle().catch((err) => {
    console.error('❌ Failed to seed WFA article:', err);
    process.exit(1);
  });
}
