import crypto from 'node:crypto';
import { resolveCityCoords, type LonLat } from './geo-coords';

export type AnalyticsRange = '7d' | '28d' | '90d';

export interface MetricDelta {
  value: number;
  previous: number;
  changePct: number | null;
}

export interface DailyTrendPoint {
  date: string; // YYYY-MM-DD
  label: string; // e.g., "Nov 28"
  activeUsers: number;
  pageViews: number;
  avgEngagementSeconds: number;
}

export interface SourcePlatformItem {
  source: string;
  label: string;
  channel: string;
  sessions: number;
  activeUsers: number;
  sharePct: number;
  engagementRatePct: number;
}

export interface ChannelGroupItem {
  channel: string;
  sessions: number;
  activeUsers: number;
  sharePct: number;
  engagementRatePct: number;
  sources: SourcePlatformItem[];
}

export interface NewVsReturningItem {
  type: 'new' | 'returning';
  label: string;
  activeUsers: number;
  sessions: number;
  sharePct: number;
}

export interface TrackedEventItem {
  eventName: string;
  label: string;
  description: string;
  count: number;
  users: number;
  realtimeCount?: number;
  isShare?: boolean;
  isKeyEvent?: boolean;
}

export interface ShareMethodItem {
  method: string;
  label: string;
  count: number;
  users: number;
}

export interface SharedArticleItem {
  path: string;
  title: string;
  shares: number;
  users: number;
}

export interface TopPageItem {
  path: string;
  title: string;
  views: number;
  users: number;
  avgEngagementSeconds: number;
  engagementRatePct: number;
}

export interface CountryMetricItem {
  country: string;
  countryId: string;
  activeUsers: number;
  sessions: number;
  pageViews: number;
  sharePct: number;
  coords: LonLat | null;
}

export interface CityMetricItem {
  city: string;
  country: string;
  countryId: string;
  activeUsers: number;
  sessions: number;
  sharePct: number;
  coords: LonLat | null;
}

export interface AnalyticsDashboardData {
  mode: 'live' | 'demo';
  configured: boolean;
  propertyId: string | null;
  range: AnalyticsRange;
  generatedAt: string;
  realtimeActiveUsers: number | null;
  kpis: {
    activeUsers: MetricDelta;
    sessions: MetricDelta;
    pageViews: MetricDelta;
    avgEngagementSeconds: MetricDelta;
    engagementRatePct: MetricDelta;
    viewsPerUser: MetricDelta;
    shareClicks: MetricDelta;
    keyEvents: MetricDelta;
    leadActions: MetricDelta;
  };
  dailyTrend: DailyTrendPoint[];
  channels: ChannelGroupItem[];
  sources: SourcePlatformItem[];
  newVsReturning: NewVsReturningItem[];
  customEvents: TrackedEventItem[];
  shareMethods: ShareMethodItem[];
  topSharedPages: SharedArticleItem[];
  topPages: TopPageItem[];
  countries: CountryMetricItem[];
  cities: CityMetricItem[];
  warnings: string[];
}

interface Ga4Credentials {
  propertyId: string;
  clientEmail: string;
  privateKey: string;
}

interface Ga4RunReportResponse {
  rows?: Array<{
    dimensionValues?: Array<{ value?: string }>;
    metricValues?: Array<{ value?: string }>;
  }>;
}

interface Ga4BatchResponse {
  reports?: Ga4RunReportResponse[];
}

export const REAL_TRACKED_EVENTS: ReadonlyArray<{
  eventName: string;
  label: string;
  description: string;
  isShare?: boolean;
  isKeyEvent?: boolean;
}> = [
  {
    eventName: 'cv_download',
    label: 'CV Downloads',
    description: 'Key event: clicks on Download CV (About & Footer)',
    isKeyEvent: true,
  },
  {
    eventName: 'contact_click',
    label: 'Contact & Social Clicks',
    description: 'Key event: clicks on Email, Copy Email, LinkedIn, GitHub, or X',
    isKeyEvent: true,
  },
  {
    eventName: 'article_read_75',
    label: 'Article Read ≥ 75%',
    description: 'Key event: visitors who scrolled through at least 75% of an article',
    isKeyEvent: true,
  },
  {
    eventName: 'article_share',
    label: 'Share Button Clicks',
    description: 'Key event: clicks on article share buttons (LinkedIn, X, WhatsApp, Copy Link, IG Story)',
    isShare: true,
    isKeyEvent: true,
  },
  {
    eventName: 'article_view',
    label: 'Article Views',
    description: 'Article pages opened by visitors',
  },
  {
    eventName: 'article_outbound_click',
    label: 'Outbound Link Clicks',
    description: 'Clicks on external GitHub, demo, or reference links',
  },
  {
    eventName: 'article_code_copy',
    label: 'Code Snippet Copies',
    description: 'Clicks on the copy button inside article code blocks',
  },
  {
    eventName: 'click_resume',
    label: 'CV Downloads (Legacy)',
    description: 'Legacy footer resume click event for historical continuity',
  },
  {
    eventName: 'toggle_dark_mode',
    label: 'Theme Toggles',
    description: 'Switches between Light and Dark mode',
  },
];

const SHARE_METHOD_LABELS: Record<string, string> = {
  linkedin: 'LinkedIn',
  x: 'X (Twitter)',
  whatsapp: 'WhatsApp',
  copy_link: 'Copy Link',
  native_share: 'Native Share',
  instagram_story_9x16_light: 'IG Story (Light)',
  instagram_story_9x16_dark: 'IG Story (Dark)',
  instagram_story_open: 'IG Story Modal',
};

function normalizeSourceLabel(rawSource: string): { key: string; label: string } {
  const s = rawSource.trim().toLowerCase();
  if (!s || s === '(direct)' || s === 'direct') {
    return { key: 'direct', label: 'Direct' };
  }
  if (s === '(not set)') {
    return { key: 'not_set', label: 'Unknown' };
  }
  if (s.includes('instagram') || s === 'ig') {
    return { key: 'instagram', label: 'Instagram' };
  }
  if (s.includes('facebook') || s === 'fb' || s === 'fb.com') {
    return { key: 'facebook', label: 'Facebook' };
  }
  if (s.includes('tiktok')) {
    return { key: 'tiktok', label: 'TikTok' };
  }
  if (s.includes('linkedin') || s === 'lnkd.in') {
    return { key: 'linkedin', label: 'LinkedIn' };
  }
  if (s === 't.co' || s.includes('twitter') || s === 'x.com') {
    return { key: 'x', label: 'X (Twitter)' };
  }
  if (s.includes('threads')) {
    return { key: 'threads', label: 'Threads' };
  }
  if (s.includes('youtube') || s === 'youtu.be') {
    return { key: 'youtube', label: 'YouTube' };
  }
  if (s.includes('whatsapp') || s === 'wa.me') {
    return { key: 'whatsapp', label: 'WhatsApp' };
  }
  if (s.includes('github')) {
    return { key: 'github', label: 'GitHub' };
  }
  if (s.includes('google')) {
    return { key: 'google', label: 'Google' };
  }
  if (s.includes('bing')) {
    return { key: 'bing', label: 'Bing' };
  }
  if (s.includes('duckduckgo')) {
    return { key: 'duckduckgo', label: 'DuckDuckGo' };
  }
  if (s.includes('chatgpt') || s.includes('openai')) {
    return { key: 'chatgpt', label: 'ChatGPT' };
  }
  const cleaned = s.replace(/^www\./, '');
  return { key: cleaned, label: cleaned };
}

let cachedToken: { accessToken: string; expiresAt: number } | null = null;
const reportCache = new Map<string, { data: AnalyticsDashboardData; expiresAt: number }>();
const REPORT_CACHE_TTL_MS = 5 * 60 * 1000;

export function getGa4Credentials(): Ga4Credentials | null {
  const rawPropertyId = (
    process.env.GA4_PROPERTY_ID ||
    process.env.GOOGLE_ANALYTICS_PROPERTY_ID ||
    ''
  )
    .trim()
    .replace(/^properties\//, '');
  const clientEmail = (
    process.env.GA4_CLIENT_EMAIL ||
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL ||
    ''
  ).trim();
  const rawPrivateKey =
    process.env.GA4_PRIVATE_KEY || process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY || '';
  const privateKey = rawPrivateKey.replace(/\\n/g, '\n').trim();

  if (!rawPropertyId || !clientEmail || !privateKey) {
    return null;
  }

  return {
    propertyId: rawPropertyId,
    clientEmail,
    privateKey,
  };
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

async function getGoogleAccessToken(creds: Ga4Credentials): Promise<string> {
  const now = Date.now();
  if (cachedToken && cachedToken.expiresAt > now + 60_000) {
    return cachedToken.accessToken;
  }

  const iat = Math.floor(now / 1000);
  const exp = iat + 3600;

  const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const payload = base64UrlEncode(
    JSON.stringify({
      iss: creds.clientEmail,
      scope: 'https://www.googleapis.com/auth/analytics.readonly',
      aud: 'https://oauth2.googleapis.com/token',
      exp,
      iat,
    })
  );

  const signingInput = `${header}.${payload}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(signingInput);
  signer.end();
  const signature = base64UrlEncode(signer.sign(creds.privateKey));
  const assertion = `${signingInput}.${signature}`;

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
    cache: 'no-store',
  });

  if (!tokenRes.ok) {
    const errText = await tokenRes.text();
    throw new Error(`Google OAuth token exchange failed (${tokenRes.status}): ${errText}`);
  }

  const json = (await tokenRes.json()) as { access_token: string; expires_in?: number };
  const expiresInMs = (json.expires_in ?? 3600) * 1000;
  cachedToken = {
    accessToken: json.access_token,
    expiresAt: now + expiresInMs,
  };
  return json.access_token;
}

async function batchRunReports(
  creds: Ga4Credentials,
  accessToken: string,
  requests: Record<string, unknown>[]
): Promise<Ga4RunReportResponse[]> {
  const res = await fetch(
    `https://analyticsdata.googleapis.com/v1beta/properties/${creds.propertyId}:batchRunReports`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ requests }),
      cache: 'no-store',
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`GA4 batchRunReports failed (${res.status}): ${errText}`);
  }

  const json = (await res.json()) as Ga4BatchResponse;
  return json.reports ?? [];
}

async function runSingleReport(
  creds: Ga4Credentials,
  accessToken: string,
  body: Record<string, unknown>
): Promise<Ga4RunReportResponse> {
  const res = await fetch(
    `https://analyticsdata.googleapis.com/v1beta/properties/${creds.propertyId}:runReport`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      cache: 'no-store',
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`GA4 runReport failed (${res.status}): ${errText}`);
  }

  return (await res.json()) as Ga4RunReportResponse;
}

async function runRealtimeSnapshot(
  creds: Ga4Credentials,
  accessToken: string
): Promise<{ activeUsers: number | null; eventCounts: Map<string, number> }> {
  const eventCounts = new Map<string, number>();
  try {
    const [usersRes, eventsRes] = await Promise.all([
      fetch(
        `https://analyticsdata.googleapis.com/v1beta/properties/${creds.propertyId}:runRealtimeReport`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            metrics: [{ name: 'activeUsers' }],
          }),
          cache: 'no-store',
        }
      ),
      fetch(
        `https://analyticsdata.googleapis.com/v1beta/properties/${creds.propertyId}:runRealtimeReport`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            dimensions: [{ name: 'eventName' }],
            metrics: [{ name: 'eventCount' }],
          }),
          cache: 'no-store',
        }
      ),
    ]);

    let activeUsers: number | null = null;
    if (usersRes.ok) {
      const json = (await usersRes.json()) as Ga4RunReportResponse;
      activeUsers = Number(json.rows?.[0]?.metricValues?.[0]?.value ?? 0);
    }

    if (eventsRes.ok) {
      const json = (await eventsRes.json()) as Ga4RunReportResponse;
      for (const row of json.rows ?? []) {
        const name = row.dimensionValues?.[0]?.value || '';
        const count = Number(row.metricValues?.[0]?.value ?? 0);
        if (name && count > 0) {
          eventCounts.set(name, count);
        }
      }
    }

    return { activeUsers, eventCounts };
  } catch {
    return { activeUsers: null, eventCounts };
  }
}

function getDateRanges(range: AnalyticsRange) {
  const days = range === '7d' ? 7 : range === '90d' ? 90 : 28;
  return {
    current: { startDate: `${days}daysAgo`, endDate: 'today' },
    previous: { startDate: `${days * 2}daysAgo`, endDate: `${days + 1}daysAgo` },
  };
}

function num(val?: string): number {
  const parsed = Number(val ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

function buildDelta(value: number, previous: number): MetricDelta {
  if (previous <= 0) {
    return { value, previous, changePct: value > 0 ? 100 : null };
  }
  const pct = ((value - previous) / previous) * 100;
  return { value, previous, changePct: Number(pct.toFixed(1)) };
}

function formatGaDate(yyyymmdd: string): { iso: string; label: string } {
  if (yyyymmdd.length !== 8) return { iso: yyyymmdd, label: yyyymmdd };
  const year = yyyymmdd.slice(0, 4);
  const month = yyyymmdd.slice(4, 6);
  const day = yyyymmdd.slice(6, 8);
  const iso = `${year}-${month}-${day}`;
  const d = new Date(`${iso}T00:00:00Z`);
  const label = d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
  return { iso, label };
}

export async function fetchLiveGa4Analytics(
  range: AnalyticsRange,
  bypassCache = false
): Promise<AnalyticsDashboardData> {
  const creds = getGa4Credentials();
  if (!creds) {
    throw new Error('GA4 credentials are not configured');
  }

  const cacheKey = `${creds.propertyId}:${range}`;
  if (!bypassCache) {
    const cached = reportCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data;
    }
  }

  const accessToken = await getGoogleAccessToken(creds);
  const { current, previous } = getDateRanges(range);
  const warnings: string[] = [];

  const [batch1, batch2, realtimeSnapshot] = await Promise.all([
    batchRunReports(creds, accessToken, [
      // 0: Summary KPIs (current + previous)
      {
        dateRanges: [current, previous],
        metrics: [
          { name: 'activeUsers' },
          { name: 'sessions' },
          { name: 'screenPageViews' },
          { name: 'userEngagementDuration' },
          { name: 'engagementRate' },
        ],
      },
      // 1: Daily Trend
      {
        dateRanges: [current],
        dimensions: [{ name: 'date' }],
        metrics: [
          { name: 'activeUsers' },
          { name: 'screenPageViews' },
          { name: 'userEngagementDuration' },
        ],
        orderBys: [{ dimension: { dimensionName: 'date' } }],
      },
      // 2: Acquisition — Session Default Channel Group
      {
        dateRanges: [current],
        dimensions: [{ name: 'sessionDefaultChannelGroup' }],
        metrics: [{ name: 'sessions' }, { name: 'activeUsers' }, { name: 'engagementRate' }],
        orderBys: [{ metric: { metricName: 'sessions' }, desc: true }],
        limit: 8,
      },
      // 3: Acquisition — New vs Returning Users
      {
        dateRanges: [current],
        dimensions: [{ name: 'newVsReturning' }],
        metrics: [{ name: 'activeUsers' }, { name: 'sessions' }],
      },
      // 4: Engagement — Top Pages
      {
        dateRanges: [current],
        dimensions: [{ name: 'pagePath' }, { name: 'pageTitle' }],
        metrics: [
          { name: 'screenPageViews' },
          { name: 'activeUsers' },
          { name: 'userEngagementDuration' },
          { name: 'engagementRate' },
        ],
        orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }],
        limit: 10,
      },
    ]),
    batchRunReports(creds, accessToken, [
      // 0: Custom Events (real portfolio events only)
      {
        dateRanges: [current, previous],
        dimensions: [{ name: 'eventName' }],
        metrics: [{ name: 'eventCount' }, { name: 'totalUsers' }],
        dimensionFilter: {
          filter: {
            fieldName: 'eventName',
            inListFilter: {
              values: REAL_TRACKED_EVENTS.map((e) => e.eventName),
            },
          },
        },
      },
      // 1: Countries
      {
        dateRanges: [current],
        dimensions: [{ name: 'country' }, { name: 'countryId' }],
        metrics: [
          { name: 'activeUsers' },
          { name: 'sessions' },
          { name: 'screenPageViews' },
        ],
        orderBys: [{ metric: { metricName: 'activeUsers' }, desc: true }],
        limit: 50,
      },
      // 2: Cities
      {
        dateRanges: [current],
        dimensions: [{ name: 'city' }, { name: 'country' }, { name: 'countryId' }],
        metrics: [{ name: 'activeUsers' }, { name: 'sessions' }],
        orderBys: [{ metric: { metricName: 'activeUsers' }, desc: true }],
        limit: 60,
      },
      // 3: Top Shared Articles
      {
        dateRanges: [current],
        dimensions: [{ name: 'pagePath' }, { name: 'pageTitle' }],
        metrics: [{ name: 'eventCount' }, { name: 'totalUsers' }],
        dimensionFilter: {
          filter: {
            fieldName: 'eventName',
            stringFilter: { matchType: 'EXACT', value: 'article_share' },
          },
        },
        orderBys: [{ metric: { metricName: 'eventCount' }, desc: true }],
        limit: 8,
      },
      // 4: Detailed Traffic Sources (Instagram, Facebook, TikTok, LinkedIn, Google, etc.)
      {
        dateRanges: [current],
        dimensions: [{ name: 'sessionDefaultChannelGroup' }, { name: 'sessionSource' }],
        metrics: [{ name: 'sessions' }, { name: 'activeUsers' }, { name: 'engagementRate' }],
        orderBys: [{ metric: { metricName: 'sessions' }, desc: true }],
        limit: 30,
      },
    ]),
    runRealtimeSnapshot(creds, accessToken),
  ]);
  const realtimeActiveUsers = realtimeSnapshot.activeUsers;

  // Optional: Breakdown of `article_share` by `share_method` (requires custom dimension in GA4)
  let shareMethods: ShareMethodItem[] = [];
  try {
    const shareMethodReport = await runSingleReport(creds, accessToken, {
      dateRanges: [current],
      dimensions: [{ name: 'customEvent:share_method' }],
      metrics: [{ name: 'eventCount' }, { name: 'totalUsers' }],
      dimensionFilter: {
        filter: {
          fieldName: 'eventName',
          stringFilter: { matchType: 'EXACT', value: 'article_share' },
        },
      },
      orderBys: [{ metric: { metricName: 'eventCount' }, desc: true }],
      limit: 10,
    });

    shareMethods = (shareMethodReport.rows ?? [])
      .map((row) => {
        const method = row.dimensionValues?.[0]?.value || 'unknown';
        return {
          method,
          label: SHARE_METHOD_LABELS[method] || method,
          count: num(row.metricValues?.[0]?.value),
          users: num(row.metricValues?.[1]?.value),
        };
      })
      .filter((item) => item.count > 0);
  } catch {
    warnings.push(
      'Share platform breakdown is not enabled yet. Register the "share_method" custom dimension in Google Analytics to see clicks by platform.'
    );
  }

  // Parse Summary KPIs (rows[0] = current, rows[1] = previous when dateRanges has 2 ranges)
  const summaryRows = batch1[0]?.rows ?? [];
  const currRow = summaryRows.find((r) => r.dimensionValues?.[0]?.value === 'date_range_0') ?? summaryRows[0];
  const prevRow = summaryRows.find((r) => r.dimensionValues?.[0]?.value === 'date_range_1') ?? summaryRows[1];

  const currUsers = num(currRow?.metricValues?.[0]?.value);
  const currSessions = num(currRow?.metricValues?.[1]?.value);
  const currViews = num(currRow?.metricValues?.[2]?.value);
  const currEngDur = num(currRow?.metricValues?.[3]?.value);
  const currEngRatePct = Number((num(currRow?.metricValues?.[4]?.value) * 100).toFixed(1));

  const prevUsers = num(prevRow?.metricValues?.[0]?.value);
  const prevSessions = num(prevRow?.metricValues?.[1]?.value);
  const prevViews = num(prevRow?.metricValues?.[2]?.value);
  const prevEngDur = num(prevRow?.metricValues?.[3]?.value);
  const prevEngRatePct = Number((num(prevRow?.metricValues?.[4]?.value) * 100).toFixed(1));

  const currAvgEng = currUsers > 0 ? currEngDur / currUsers : 0;
  const prevAvgEng = prevUsers > 0 ? prevEngDur / prevUsers : 0;
  const currViewsPerUser = currUsers > 0 ? currViews / currUsers : 0;
  const prevViewsPerUser = prevUsers > 0 ? prevViews / prevUsers : 0;

  // Parse Daily Trend
  const dailyTrend: DailyTrendPoint[] = (batch1[1]?.rows ?? []).map((row) => {
    const { iso, label } = formatGaDate(row.dimensionValues?.[0]?.value ?? '');
    const users = num(row.metricValues?.[0]?.value);
    const views = num(row.metricValues?.[1]?.value);
    const engDur = num(row.metricValues?.[2]?.value);
    return {
      date: iso,
      label,
      activeUsers: users,
      pageViews: views,
      avgEngagementSeconds: users > 0 ? Math.round(engDur / users) : 0,
    };
  });

  // Parse Detailed Sources (merged by normalized platform label per channel)
  const sourceByChannelAndKey = new Map<
    string,
    { source: string; label: string; channel: string; sessions: number; activeUsers: number; weightedEngRate: number }
  >();
  const sourceTotalsByKey = new Map<
    string,
    { source: string; label: string; channel: string; sessions: number; activeUsers: number; weightedEngRate: number }
  >();

  let totalSourceSessions = 0;
  for (const row of batch2[4]?.rows ?? []) {
    const channel = row.dimensionValues?.[0]?.value || 'Unassigned';
    const rawSource = row.dimensionValues?.[1]?.value || '(not set)';
    const sessions = num(row.metricValues?.[0]?.value);
    const activeUsers = num(row.metricValues?.[1]?.value);
    const engRate = num(row.metricValues?.[2]?.value);
    if (sessions <= 0) continue;
    totalSourceSessions += sessions;

    const { key, label } = normalizeSourceLabel(rawSource);
    const chKey = `${channel}::${key}`;
    const existingCh = sourceByChannelAndKey.get(chKey);
    if (existingCh) {
      existingCh.sessions += sessions;
      existingCh.activeUsers += activeUsers;
      existingCh.weightedEngRate += engRate * sessions;
    } else {
      sourceByChannelAndKey.set(chKey, {
        source: key,
        label,
        channel,
        sessions,
        activeUsers,
        weightedEngRate: engRate * sessions,
      });
    }

    const existingTotal = sourceTotalsByKey.get(key);
    if (existingTotal) {
      existingTotal.sessions += sessions;
      existingTotal.activeUsers += activeUsers;
      existingTotal.weightedEngRate += engRate * sessions;
    } else {
      sourceTotalsByKey.set(key, {
        source: key,
        label,
        channel,
        sessions,
        activeUsers,
        weightedEngRate: engRate * sessions,
      });
    }
  }

  const sources: SourcePlatformItem[] = Array.from(sourceTotalsByKey.values())
    .sort((a, b) => b.sessions - a.sessions)
    .map((s) => ({
      source: s.source,
      label: s.label,
      channel: s.channel,
      sessions: s.sessions,
      activeUsers: s.activeUsers,
      sharePct:
        totalSourceSessions > 0
          ? Number(((s.sessions / totalSourceSessions) * 100).toFixed(1))
          : 0,
      engagementRatePct:
        s.sessions > 0
          ? Number(((s.weightedEngRate / s.sessions) * 100).toFixed(1))
          : 0,
    }));

  // Parse Channels
  const channelRows = batch1[2]?.rows ?? [];
  const totalChannelSessions = channelRows.reduce(
    (sum, r) => sum + num(r.metricValues?.[0]?.value),
    0
  );
  const channels: ChannelGroupItem[] = channelRows.map((row) => {
    const channel = row.dimensionValues?.[0]?.value || 'Unassigned';
    const sessions = num(row.metricValues?.[0]?.value);
    const activeUsers = num(row.metricValues?.[1]?.value);
    const engagementRatePct = Number((num(row.metricValues?.[2]?.value) * 100).toFixed(1));
    const channelSources = Array.from(sourceByChannelAndKey.values())
      .filter((s) => s.channel === channel)
      .sort((a, b) => b.sessions - a.sessions)
      .map((s) => ({
        source: s.source,
        label: s.label,
        channel: s.channel,
        sessions: s.sessions,
        activeUsers: s.activeUsers,
        sharePct:
          sessions > 0 ? Number(((s.sessions / sessions) * 100).toFixed(1)) : 0,
        engagementRatePct:
          s.sessions > 0
            ? Number(((s.weightedEngRate / s.sessions) * 100).toFixed(1))
            : 0,
      }));
    return {
      channel,
      sessions,
      activeUsers,
      sharePct:
        totalChannelSessions > 0
          ? Number(((sessions / totalChannelSessions) * 100).toFixed(1))
          : 0,
      engagementRatePct,
      sources: channelSources,
    };
  });

  // Parse New vs Returning
  let newUsersCount = 0;
  let newSessionsCount = 0;
  let returningUsersCount = 0;
  let returningSessionsCount = 0;
  for (const row of batch1[3]?.rows ?? []) {
    const val = (row.dimensionValues?.[0]?.value || '').toLowerCase();
    const u = num(row.metricValues?.[0]?.value);
    const s = num(row.metricValues?.[1]?.value);
    if (val === 'new') {
      newUsersCount += u;
      newSessionsCount += s;
    } else if (val === 'returning') {
      returningUsersCount += u;
      returningSessionsCount += s;
    }
  }
  const totalNR = newUsersCount + returningUsersCount;
  const newVsReturning: NewVsReturningItem[] = [
    {
      type: 'new',
      label: 'New Users',
      activeUsers: newUsersCount,
      sessions: newSessionsCount,
      sharePct: totalNR > 0 ? Number(((newUsersCount / totalNR) * 100).toFixed(1)) : 0,
    },
    {
      type: 'returning',
      label: 'Returning Users',
      activeUsers: returningUsersCount,
      sessions: returningSessionsCount,
      sharePct: totalNR > 0 ? Number(((returningUsersCount / totalNR) * 100).toFixed(1)) : 0,
    },
  ];

  // Parse Top Pages
  const topPages: TopPageItem[] = (batch1[4]?.rows ?? []).map((row) => {
    const views = num(row.metricValues?.[0]?.value);
    const users = num(row.metricValues?.[1]?.value);
    const engDur = num(row.metricValues?.[2]?.value);
    const engagementRatePct = Number((num(row.metricValues?.[3]?.value) * 100).toFixed(1));
    return {
      path: row.dimensionValues?.[0]?.value || '/',
      title: row.dimensionValues?.[1]?.value || '(Untitled)',
      views,
      users,
      avgEngagementSeconds: users > 0 ? Math.round(engDur / users) : 0,
      engagementRatePct,
    };
  });

  // Parse Custom Events (current + previous for shareClicks delta)
  const eventCountsCurr = new Map<string, { count: number; users: number }>();
  const eventCountsPrev = new Map<string, number>();

  for (const row of batch2[0]?.rows ?? []) {
    const eventName = row.dimensionValues?.[0]?.value || '';
    const dateRange = row.dimensionValues?.[1]?.value || 'date_range_0';
    const count = num(row.metricValues?.[0]?.value);
    const users = num(row.metricValues?.[1]?.value);
    if (dateRange === 'date_range_1') {
      eventCountsPrev.set(eventName, count);
    } else {
      eventCountsCurr.set(eventName, { count, users });
    }
  }

  const customEvents: TrackedEventItem[] = REAL_TRACKED_EVENTS.map((def) => {
    const stats = eventCountsCurr.get(def.eventName) ?? { count: 0, users: 0 };
    const realtimeCount = realtimeSnapshot.eventCounts.get(def.eventName) ?? 0;
    return {
      ...def,
      count: stats.count,
      users: stats.users,
      realtimeCount,
    };
  });

  const currShareClicks = eventCountsCurr.get('article_share')?.count ?? 0;
  const prevShareClicks = eventCountsPrev.get('article_share') ?? 0;

  const keyEventNames = REAL_TRACKED_EVENTS.filter((e) => e.isKeyEvent).map((e) => e.eventName);
  const currKeyEvents = keyEventNames.reduce(
    (sum, name) => sum + (eventCountsCurr.get(name)?.count ?? 0),
    0
  );
  const prevKeyEvents = keyEventNames.reduce(
    (sum, name) => sum + (eventCountsPrev.get(name) ?? 0),
    0
  );

  const currLeadActions =
    (eventCountsCurr.get('cv_download')?.count ?? 0) +
    (eventCountsCurr.get('contact_click')?.count ?? 0);
  const prevLeadActions =
    (eventCountsPrev.get('cv_download') ?? 0) +
    (eventCountsPrev.get('contact_click') ?? 0);

  // Parse Countries
  const countryRows = batch2[1]?.rows ?? [];
  const totalCountryUsers = countryRows.reduce(
    (sum, r) => sum + num(r.metricValues?.[0]?.value),
    0
  );
  const countries: CountryMetricItem[] = countryRows
    .map((row) => {
      const country = row.dimensionValues?.[0]?.value || '(not set)';
      const countryId = (row.dimensionValues?.[1]?.value || '').toUpperCase();
      const activeUsers = num(row.metricValues?.[0]?.value);
      const sessions = num(row.metricValues?.[1]?.value);
      const pageViews = num(row.metricValues?.[2]?.value);
      return {
        country,
        countryId,
        activeUsers,
        sessions,
        pageViews,
        sharePct:
          totalCountryUsers > 0
            ? Number(((activeUsers / totalCountryUsers) * 100).toFixed(1))
            : 0,
        coords: resolveCityCoords('', countryId),
      };
    })
    .filter((c) => c.country !== '(not set)' && c.activeUsers > 0);

  // Parse Cities
  const cityRows = batch2[2]?.rows ?? [];
  const totalCityUsers = cityRows.reduce(
    (sum, r) => sum + num(r.metricValues?.[0]?.value),
    0
  );
  const cities: CityMetricItem[] = cityRows
    .map((row) => {
      const city = row.dimensionValues?.[0]?.value || '(not set)';
      const country = row.dimensionValues?.[1]?.value || '';
      const countryId = (row.dimensionValues?.[2]?.value || '').toUpperCase();
      const activeUsers = num(row.metricValues?.[0]?.value);
      const sessions = num(row.metricValues?.[1]?.value);
      return {
        city,
        country,
        countryId,
        activeUsers,
        sessions,
        sharePct:
          totalCityUsers > 0 ? Number(((activeUsers / totalCityUsers) * 100).toFixed(1)) : 0,
        coords: resolveCityCoords(city, countryId),
      };
    })
    .filter((c) => c.city !== '(not set)' && c.activeUsers > 0);

  // Parse Top Shared Pages
  const topSharedPages: SharedArticleItem[] = (batch2[3]?.rows ?? []).map((row) => ({
    path: row.dimensionValues?.[0]?.value || '/',
    title: row.dimensionValues?.[1]?.value || '(Untitled)',
    shares: num(row.metricValues?.[0]?.value),
    users: num(row.metricValues?.[1]?.value),
  }));

  const data: AnalyticsDashboardData = {
    mode: 'live',
    configured: true,
    propertyId: creds.propertyId,
    range,
    generatedAt: new Date().toISOString(),
    realtimeActiveUsers,
    kpis: {
      activeUsers: buildDelta(currUsers, prevUsers),
      sessions: buildDelta(currSessions, prevSessions),
      pageViews: buildDelta(currViews, prevViews),
      avgEngagementSeconds: buildDelta(Math.round(currAvgEng), Math.round(prevAvgEng)),
      engagementRatePct: buildDelta(currEngRatePct, prevEngRatePct),
      viewsPerUser: buildDelta(
        Number(currViewsPerUser.toFixed(2)),
        Number(prevViewsPerUser.toFixed(2))
      ),
      shareClicks: buildDelta(currShareClicks, prevShareClicks),
      keyEvents: buildDelta(currKeyEvents, prevKeyEvents),
      leadActions: buildDelta(currLeadActions, prevLeadActions),
    },
    dailyTrend,
    channels,
    sources,
    newVsReturning,
    customEvents,
    shareMethods,
    topSharedPages,
    topPages,
    countries,
    cities,
    warnings,
  };

  reportCache.set(cacheKey, { data, expiresAt: Date.now() + REPORT_CACHE_TTL_MS });
  return data;
}

export function getDemoAnalyticsData(range: AnalyticsRange): AnalyticsDashboardData {
  const days = range === '7d' ? 7 : range === '90d' ? 90 : 28;
  const scale = days / 28;
  const today = new Date();

  const dailyTrend: DailyTrendPoint[] = [];
  let totalUsers = 0;
  let totalViews = 0;

  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setUTCDate(today.getUTCDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    });
    const wave = Math.sin(i * 0.45) * 18 + Math.cos(i * 0.9) * 10;
    const users = Math.max(24, Math.round(68 + wave));
    const views = Math.round(users * (2.4 + ((i % 5) * 0.14)));
    const avgEng = Math.round(138 + Math.sin(i * 0.6) * 28);
    totalUsers += users;
    totalViews += views;
    dailyTrend.push({
      date: iso,
      label,
      activeUsers: users,
      pageViews: views,
      avgEngagementSeconds: avgEng,
    });
  }

  const activeUsers = Math.round(totalUsers * 0.72);
  const sessions = Math.round(activeUsers * 1.38);
  const shareClicks = Math.round(142 * scale);

  const demoSources: SourcePlatformItem[] = [
    { source: 'google', label: 'Google', channel: 'Organic Search', sessions: Math.round(sessions * 0.41), activeUsers: Math.round(activeUsers * 0.4), sharePct: 41, engagementRatePct: 76.9 },
    { source: 'direct', label: 'Direct', channel: 'Direct', sessions: Math.round(sessions * 0.18), activeUsers: Math.round(activeUsers * 0.18), sharePct: 18, engagementRatePct: 49.1 },
    { source: 'instagram', label: 'Instagram', channel: 'Organic Social', sessions: Math.round(sessions * 0.11), activeUsers: Math.round(activeUsers * 0.11), sharePct: 11, engagementRatePct: 72.7 },
    { source: 'linkedin', label: 'LinkedIn', channel: 'Organic Social', sessions: Math.round(sessions * 0.08), activeUsers: Math.round(activeUsers * 0.08), sharePct: 8, engagementRatePct: 68.5 },
    { source: 'github', label: 'GitHub', channel: 'Referral', sessions: Math.round(sessions * 0.08), activeUsers: Math.round(activeUsers * 0.08), sharePct: 8, engagementRatePct: 71.2 },
    { source: 'tiktok', label: 'TikTok', channel: 'Organic Social', sessions: Math.round(sessions * 0.03), activeUsers: Math.round(activeUsers * 0.03), sharePct: 3, engagementRatePct: 58.0 },
    { source: 'facebook', label: 'Facebook', channel: 'Organic Social', sessions: Math.round(sessions * 0.02), activeUsers: Math.round(activeUsers * 0.02), sharePct: 2, engagementRatePct: 42.9 },
    { source: 'bing', label: 'Bing', channel: 'Organic Search', sessions: Math.round(sessions * 0.03), activeUsers: Math.round(activeUsers * 0.03), sharePct: 3, engagementRatePct: 64.0 },
  ];

  const channelsRaw = [
    { channel: 'Organic Search', sessions: Math.round(sessions * 0.44), activeUsers: Math.round(activeUsers * 0.43), engagementRatePct: 75.8 },
    { channel: 'Organic Social', sessions: Math.round(sessions * 0.24), activeUsers: Math.round(activeUsers * 0.25), engagementRatePct: 66.4 },
    { channel: 'Direct', sessions: Math.round(sessions * 0.18), activeUsers: Math.round(activeUsers * 0.18), engagementRatePct: 49.1 },
    { channel: 'Referral', sessions: Math.round(sessions * 0.11), activeUsers: Math.round(activeUsers * 0.11), engagementRatePct: 71.2 },
    { channel: 'Unassigned', sessions: Math.round(sessions * 0.03), activeUsers: Math.round(activeUsers * 0.03), engagementRatePct: 24.0 },
  ];

  const totalChSessions = channelsRaw.reduce((s, c) => s + c.sessions, 0);
  const channels: ChannelGroupItem[] = channelsRaw.map((c) => ({
    ...c,
    sharePct: Number(((c.sessions / totalChSessions) * 100).toFixed(1)),
    sources: demoSources.filter((src) => src.channel === c.channel),
  }));

  const newUsers = Math.round(activeUsers * 0.71);
  const returningUsers = activeUsers - newUsers;

  const countriesRaw: Array<{ country: string; countryId: string; share: number }> = [
    { country: 'Indonesia', countryId: 'ID', share: 0.56 },
    { country: 'Singapore', countryId: 'SG', share: 0.12 },
    { country: 'United States', countryId: 'US', share: 0.11 },
    { country: 'Malaysia', countryId: 'MY', share: 0.05 },
    { country: 'United Kingdom', countryId: 'GB', share: 0.04 },
    { country: 'Japan', countryId: 'JP', share: 0.03 },
    { country: 'Germany', countryId: 'DE', share: 0.03 },
    { country: 'Australia', countryId: 'AU', share: 0.03 },
    { country: 'Netherlands', countryId: 'NL', share: 0.02 },
    { country: 'India', countryId: 'IN', share: 0.01 },
  ];

  const countries: CountryMetricItem[] = countriesRaw.map((c) => {
    const u = Math.max(4, Math.round(activeUsers * c.share));
    return {
      country: c.country,
      countryId: c.countryId,
      activeUsers: u,
      sessions: Math.round(u * 1.35),
      pageViews: Math.round(u * 2.7),
      sharePct: Number((c.share * 100).toFixed(1)),
      coords: resolveCityCoords('', c.countryId),
    };
  });

  const citiesSeed: Array<{ city: string; country: string; countryId: string; share: number }> = [
    { city: 'Jakarta', country: 'Indonesia', countryId: 'ID', share: 0.28 },
    { city: 'Bandung', country: 'Indonesia', countryId: 'ID', share: 0.1 },
    { city: 'Surabaya', country: 'Indonesia', countryId: 'ID', share: 0.08 },
    { city: 'Yogyakarta', country: 'Indonesia', countryId: 'ID', share: 0.06 },
    { city: 'Denpasar', country: 'Indonesia', countryId: 'ID', share: 0.04 },
    { city: 'Singapore', country: 'Singapore', countryId: 'SG', share: 0.12 },
    { city: 'San Francisco', country: 'United States', countryId: 'US', share: 0.06 },
    { city: 'New York', country: 'United States', countryId: 'US', share: 0.05 },
    { city: 'Kuala Lumpur', country: 'Malaysia', countryId: 'MY', share: 0.05 },
    { city: 'London', country: 'United Kingdom', countryId: 'GB', share: 0.04 },
    { city: 'Tokyo', country: 'Japan', countryId: 'JP', share: 0.03 },
    { city: 'Berlin', country: 'Germany', countryId: 'DE', share: 0.03 },
    { city: 'Sydney', country: 'Australia', countryId: 'AU', share: 0.03 },
    { city: 'Amsterdam', country: 'Netherlands', countryId: 'NL', share: 0.02 },
    { city: 'Bengaluru', country: 'India', countryId: 'IN', share: 0.01 },
  ];

  const cities: CityMetricItem[] = citiesSeed.map((c) => {
    const u = Math.max(3, Math.round(activeUsers * c.share));
    return {
      city: c.city,
      country: c.country,
      countryId: c.countryId,
      activeUsers: u,
      sessions: Math.round(u * 1.32),
      sharePct: Number((c.share * 100).toFixed(1)),
      coords: resolveCityCoords(c.city, c.countryId),
    };
  });

  return {
    mode: 'demo',
    configured: Boolean(getGa4Credentials()),
    propertyId: getGa4Credentials()?.propertyId ?? null,
    range,
    generatedAt: new Date().toISOString(),
    realtimeActiveUsers: 4,
    kpis: {
      activeUsers: buildDelta(activeUsers, Math.round(activeUsers * 0.86)),
      sessions: buildDelta(sessions, Math.round(sessions * 0.89)),
      pageViews: buildDelta(totalViews, Math.round(totalViews * 0.84)),
      avgEngagementSeconds: buildDelta(154, 136),
      engagementRatePct: buildDelta(64.2, 58.9),
      viewsPerUser: buildDelta(Number((totalViews / Math.max(1, activeUsers)).toFixed(2)), 2.41),
      shareClicks: buildDelta(shareClicks, Math.round(shareClicks * 0.78)),
      keyEvents: buildDelta(Math.round(shareClicks + 89 * scale + 112 * scale + totalViews * 0.24), Math.round((shareClicks + 70 * scale + 90 * scale + totalViews * 0.2) * 0.85)),
      leadActions: buildDelta(Math.round(89 * scale + 112 * scale), Math.round((70 + 90) * scale)),
    },
    dailyTrend,
    channels,
    sources: demoSources,
    newVsReturning: [
      {
        type: 'new',
        label: 'New Users',
        activeUsers: newUsers,
        sessions: Math.round(sessions * 0.64),
        sharePct: Number(((newUsers / Math.max(1, activeUsers)) * 100).toFixed(1)),
      },
      {
        type: 'returning',
        label: 'Returning Users',
        activeUsers: returningUsers,
        sessions: Math.round(sessions * 0.36),
        sharePct: Number(((returningUsers / Math.max(1, activeUsers)) * 100).toFixed(1)),
      },
    ],
    customEvents: [
      {
        ...REAL_TRACKED_EVENTS[0],
        count: Math.round(89 * scale),
        users: Math.round(78 * scale),
      },
      {
        ...REAL_TRACKED_EVENTS[1],
        count: Math.round(112 * scale),
        users: Math.round(86 * scale),
      },
      {
        ...REAL_TRACKED_EVENTS[2],
        count: Math.round(totalViews * 0.24),
        users: Math.round(activeUsers * 0.37),
      },
      {
        ...REAL_TRACKED_EVENTS[3],
        count: shareClicks,
        users: Math.round(shareClicks * 0.82),
      },
      {
        ...REAL_TRACKED_EVENTS[4],
        count: Math.round(totalViews * 0.48),
        users: Math.round(activeUsers * 0.62),
      },
      {
        ...REAL_TRACKED_EVENTS[5],
        count: Math.round(218 * scale),
        users: Math.round(156 * scale),
      },
      {
        ...REAL_TRACKED_EVENTS[6],
        count: Math.round(186 * scale),
        users: Math.round(124 * scale),
      },
      {
        ...REAL_TRACKED_EVENTS[7],
        count: Math.round(42 * scale),
        users: Math.round(36 * scale),
      },
      {
        ...REAL_TRACKED_EVENTS[8],
        count: Math.round(134 * scale),
        users: Math.round(108 * scale),
      },
    ],
    shareMethods: [
      { method: 'copy_link', label: 'Copy Link', count: Math.round(shareClicks * 0.34), users: Math.round(shareClicks * 0.3) },
      { method: 'linkedin', label: 'LinkedIn', count: Math.round(shareClicks * 0.25), users: Math.round(shareClicks * 0.22) },
      { method: 'whatsapp', label: 'WhatsApp', count: Math.round(shareClicks * 0.2), users: Math.round(shareClicks * 0.18) },
      { method: 'instagram_story_9x16_dark', label: 'IG Story (Dark)', count: Math.round(shareClicks * 0.11), users: Math.round(shareClicks * 0.1) },
      { method: 'x', label: 'X (Twitter)', count: Math.round(shareClicks * 0.07), users: Math.round(shareClicks * 0.06) },
      { method: 'native_share', label: 'Native Share', count: Math.max(1, Math.round(shareClicks * 0.03)), users: Math.max(1, Math.round(shareClicks * 0.03)) },
    ],
    topSharedPages: [
      {
        path: '/articles/wfa-geofencing-attendance-architecture',
        title: 'Designing WFA Geofencing Attendance Architecture',
        shares: Math.round(shareClicks * 0.46),
        users: Math.round(shareClicks * 0.38),
      },
      {
        path: '/articles/nextjs-payload-cms-production-seo',
        title: 'Production SEO & Caching with Next.js 15 and Payload CMS',
        shares: Math.round(shareClicks * 0.31),
        users: Math.round(shareClicks * 0.26),
      },
      {
        path: '/articles/flutter-offline-first-erp-sync',
        title: 'Offline-First Sync Patterns for Enterprise Flutter Apps',
        shares: Math.round(shareClicks * 0.23),
        users: Math.round(shareClicks * 0.19),
      },
    ],
    topPages: [
      { path: '/', title: 'Husni Zayyin Ansori (Husni Zayn) — Software Engineer | husnizayn', views: Math.round(totalViews * 0.42), users: Math.round(activeUsers * 0.74), avgEngagementSeconds: 142, engagementRatePct: 61.6 },
      { path: '/articles', title: 'Engineering Journal & Articles', views: Math.round(totalViews * 0.19), users: Math.round(activeUsers * 0.36), avgEngagementSeconds: 98, engagementRatePct: 78.6 },
      { path: '/articles/wfa-geofencing-attendance-architecture', title: 'Designing WFA Geofencing Attendance Architecture', views: Math.round(totalViews * 0.16), users: Math.round(activeUsers * 0.29), avgEngagementSeconds: 248, engagementRatePct: 82.4 },
      { path: '/articles/nextjs-payload-cms-production-seo', title: 'Production SEO & Caching with Next.js 15 and Payload CMS', views: Math.round(totalViews * 0.13), users: Math.round(activeUsers * 0.23), avgEngagementSeconds: 215, engagementRatePct: 85.7 },
      { path: '/articles/flutter-offline-first-erp-sync', title: 'Offline-First Sync Patterns for Enterprise Flutter Apps', views: Math.round(totalViews * 0.1), users: Math.round(activeUsers * 0.18), avgEngagementSeconds: 194, engagementRatePct: 77.4 },
    ],
    countries,
    cities,
    warnings: [],
  };
}
