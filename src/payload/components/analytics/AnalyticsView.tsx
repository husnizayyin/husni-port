import React from 'react';
import type { AdminViewServerProps } from 'payload';
import { DefaultTemplate } from '@payloadcms/next/templates';
import {
  fetchLiveGa4Analytics,
  getDemoAnalyticsData,
  getGa4Credentials,
  type AnalyticsDashboardData,
} from '@/lib/ga4';
import { AnalyticsDashboardClient } from './AnalyticsDashboardClient';

export async function AnalyticsView({
  initPageResult,
  params,
  searchParams,
}: AdminViewServerProps) {
  const { req, permissions, visibleEntities } = initPageResult;

  if (!req.user) {
    return (
      <div style={{ padding: 32 }}>
        <h2>Unauthorized</h2>
        <p>Please log in to Payload Admin to view Google Analytics.</p>
      </div>
    );
  }

  let initialData: AnalyticsDashboardData;
  const creds = getGa4Credentials();

  if (creds) {
    try {
      initialData = await fetchLiveGa4Analytics('28d', false);
    } catch (error) {
      console.error('[AnalyticsView] Live GA4 fetch failed, falling back to demo:', error);
      initialData = {
        ...getDemoAnalyticsData('28d'),
        configured: true,
        warnings: [
          `Koneksi awal ke GA4 gagal: ${error instanceof Error ? error.message : 'Unknown error'}. Menampilkan preview sementara.`,
        ],
      };
    }
  } else {
    initialData = getDemoAnalyticsData('28d');
  }

  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={initPageResult.locale}
      params={params}
      payload={req.payload}
      permissions={permissions}
      searchParams={searchParams}
      user={req.user}
      visibleEntities={visibleEntities}
    >
      <AnalyticsDashboardClient initialData={initialData} />
    </DefaultTemplate>
  );
}
