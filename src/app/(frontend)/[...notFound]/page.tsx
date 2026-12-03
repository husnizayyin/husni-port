import { notFound, permanentRedirect, redirect } from 'next/navigation';
import { getPayloadRedirectForPath } from '@/lib/cms';

interface CatchAllProps {
  params: Promise<{ notFound: string[] }>;
}

export default async function CatchAllRedirectOrNotFound({ params }: CatchAllProps) {
  const { notFound: segments } = await params;
  const pathname = `/${(segments ?? []).join('/')}`;

  const match = await getPayloadRedirectForPath(pathname);
  if (match) {
    if (match.permanent) {
      permanentRedirect(match.destination);
    }
    redirect(match.destination);
  }

  notFound();
}
