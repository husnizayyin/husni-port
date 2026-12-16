import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { getPayload, type Payload } from 'payload';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

interface AssetSpec {
  key: string;
  localFile: string;
  publicPath: string;
  filename: string;
  label: string;
  alt: string;
  caption: string;
}

const ASSETS: AssetSpec[] = [
  {
    key: 'cover',
    localFile: 'public/articles/daily-a-team/cover.png',
    publicPath: '/articles/daily-a-team/cover.png',
    filename: 'daily-a-team-cover.png',
    label: 'Cover',
    alt: 'Daily A-Team internal employee mobile app cover for PT Anyar Retail Indonesia',
    caption: 'Daily A-Team — Internal employee mobile app for PT Anyar Retail Indonesia covering live attendance, payroll, time off, overtime, shift schedules, and break tracking.',
  },
  {
    key: 'home',
    localFile: 'public/articles/daily-a-team/home-dashboard.png',
    publicPath: '/articles/daily-a-team/home-dashboard.png',
    filename: 'daily-a-team-home-dashboard.png',
    label: 'Home Dashboard',
    alt: 'Daily A-Team Home Dashboard screen showing attendance status, quick actions, and break tracker',
    caption: 'Employee Home Dashboard with live attendance status, quick-action shortcuts, clock-out reminders, and daily break tracker.',
  },
  {
    key: 'directory',
    localFile: 'public/articles/daily-a-team/employee-directory.png',
    publicPath: '/articles/daily-a-team/employee-directory.png',
    filename: 'daily-a-team-employee-directory.png',
    label: 'Employee Directory',
    alt: 'Daily A-Team Employee Directory screen listing 500+ PT Anyar Retail Indonesia staff',
    caption: 'Searchable multi-branch employee directory displaying roles, divisions, and quick profile access across 500+ staff.',
  },
  {
    key: 'approval',
    localFile: 'public/articles/daily-a-team/manager-approval.png',
    publicPath: '/articles/daily-a-team/manager-approval.png',
    filename: 'daily-a-team-manager-approval.png',
    label: 'Manager Approval',
    alt: 'Daily A-Team Manager and Supervisor approval flow for attendance, time off, and shift changes',
    caption: 'Supervisor and Manager approval queue for attendance logs, time-off requests, and shift change approvals.',
  },
  {
    key: 'payslip',
    localFile: 'public/articles/daily-a-team/payslip.png',
    publicPath: '/articles/daily-a-team/payslip.png',
    filename: 'daily-a-team-payslip.png',
    label: 'Payslip',
    alt: 'Daily A-Team digital payslip (Slip Gaji) screen with itemized earnings and deductions',
    caption: 'Digital payslip view with period selector, itemized earnings and deductions, and one-tap PDF download.',
  },
  {
    key: 'account',
    localFile: 'public/articles/daily-a-team/account-profile.png',
    publicPath: '/articles/daily-a-team/account-profile.png',
    filename: 'daily-a-team-account-profile.png',
    label: 'Account Profile',
    alt: 'Daily A-Team employee account and profile screen with leave counters and document access',
    caption: 'Employee account hub with leave balances, payslip history, company documents, referrals, and security settings.',
  },
];

async function upsertMedia(payload: Payload, asset: AssetSpec) {
  const existing = await payload.find({
    collection: 'media',
    where: { filename: { equals: asset.filename } },
    limit: 1,
  });

  if (existing.docs[0]) {
    console.log(`  [exists] ${asset.filename} -> id=${existing.docs[0].id} url=${existing.docs[0].url}`);
    return existing.docs[0];
  }

  const absPath = path.resolve(process.cwd(), asset.localFile);
  const buffer = fs.readFileSync(absPath);

  console.log(`  [upload] ${asset.filename} (${buffer.length} bytes)...`);
  const created = await payload.create({
    collection: 'media',
    data: {
      alt: asset.alt,
      caption: asset.caption,
    },
    file: {
      data: buffer,
      mimetype: 'image/png',
      name: asset.filename,
      size: buffer.length,
    },
  });

  console.log(`  [done]   ${asset.filename} -> id=${created.id} url=${created.url}`);
  return created;
}

async function main() {
  const { default: config } = await import('../payload.config');
  const payload = await getPayload({ config });

  console.log('1. Uploading Daily A-Team assets to Payload CMS Media...');
  const uploaded: Record<string, { id: number; url?: string | null; asset: AssetSpec }> = {};
  for (const asset of ASSETS) {
    const doc = await upsertMedia(payload, asset);
    uploaded[asset.key] = { id: doc.id as number, url: doc.url, asset };
  }

  console.log('\n2. Linking assets to Case Study: anyar-retail-ecosystem...');
  const csRes = await payload.find({
    collection: 'case-studies',
    where: { slug: { equals: 'anyar-retail-ecosystem' } },
    limit: 1,
  });

  if (csRes.docs[0]) {
    const csDoc = csRes.docs[0];
    const galleryKeys = ['home', 'directory', 'approval', 'payslip', 'account'];
    await payload.update({
      collection: 'case-studies',
      id: csDoc.id,
      data: {
        coverImage: uploaded.cover.id,
        gallery: galleryKeys.map((k) => ({
          media: uploaded[k].id,
          label: uploaded[k].asset.label,
          caption: uploaded[k].asset.caption,
        })),
        meta: {
          ...(csDoc.meta ?? {}),
          image: uploaded.cover.id,
        },
      },
    });
    console.log(`  Updated case-study #${csDoc.id} (${csDoc.slug}) with coverImage + 5 gallery screens + meta.image.`);
  } else {
    console.warn('  [warn] case-study anyar-retail-ecosystem not found!');
  }

  console.log('\n3. Linking Daily A-Team showcase images into Career Journey article...');
  const artRes = await payload.find({
    collection: 'articles',
    where: { slug: { equals: 'perjalanan-karir-software-engineer-dari-bandung-jakarta-hingga-singapura' } },
    limit: 1,
    depth: 0,
  });

  if (artRes.docs[0]) {
    const artDoc = artRes.docs[0];
    const content = artDoc.content as {
      root?: {
        children?: Array<Record<string, unknown>>;
      };
    };
    const children = content?.root?.children;

    if (Array.isArray(children)) {
      const alreadyHasDailyATeam = children.some(
        (node) =>
          node.type === 'block' &&
          typeof node.fields === 'object' &&
          node.fields !== null &&
          (node.fields as Record<string, unknown>).blockType === 'articleImage' &&
          String((node.fields as Record<string, unknown>).externalUrl ?? '').includes('daily-a-team')
      );

      if (alreadyHasDailyATeam) {
        console.log('  [skip] Career article already contains Daily A-Team image blocks.');
      } else {
        const anyarPhotoIdx = children.findIndex(
          (node) =>
            node.type === 'block' &&
            typeof node.fields === 'object' &&
            node.fields !== null &&
            String((node.fields as Record<string, unknown>).externalUrl ?? '').includes('anyar-retail-photo')
        );

        const newBlocks = ['cover', 'home', 'approval', 'payslip'].map((k) => ({
          type: 'block',
          format: '',
          version: 2,
          fields: {
            id: crypto.randomUUID(),
            blockName: '',
            blockType: 'articleImage',
            media: uploaded[k].id,
            externalUrl: uploaded[k].asset.publicPath,
            alt: uploaded[k].asset.alt,
            caption: uploaded[k].asset.caption,
          },
        }));

        const insertAt = anyarPhotoIdx >= 0 ? anyarPhotoIdx + 1 : children.length;
        const updatedChildren = [
          ...children.slice(0, insertAt),
          ...newBlocks,
          ...children.slice(insertAt),
        ];

        await payload.update({
          collection: 'articles',
          id: artDoc.id,
          data: {
            content: {
              ...content,
              root: {
                ...content.root,
                children: updatedChildren,
              },
            } as never,
          },
        });
        console.log(`  Inserted ${newBlocks.length} Daily A-Team image blocks into article #${artDoc.id} at index ${insertAt}.`);
      }
    }
  } else {
    console.warn('  [warn] Career journey article not found!');
  }

  console.log('\nAll done!');
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
