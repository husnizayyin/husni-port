'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  Clock,
  Eye,
  Globe,
  RefreshCw,
  Share2,
  TrendingDown,
  TrendingUp,
  Users,
} from 'lucide-react';
import type { AnalyticsDashboardData, AnalyticsRange, MetricDelta } from '@/lib/ga4';
import { countryCodeToFlag } from '@/lib/geo-coords';
import {
  ChannelBarChart,
  CustomEventsSection,
  formatDuration,
  NewVsReturningDonut,
  TrafficTrendChart,
} from './AnalyticsCharts';
import { WorldUserMap } from './WorldUserMap';
import './analytics.css';

interface AnalyticsDashboardClientProps {
  initialData: AnalyticsDashboardData;
}

const RANGE_OPTIONS: ReadonlyArray<{ value: AnalyticsRange; label: string }> = [
  { value: '7d', label: '7 Hari' },
  { value: '28d', label: '28 Hari' },
  { value: '90d', label: '90 Hari' },
];

function DeltaPill({ delta }: { delta: MetricDelta }) {
  if (delta.changePct === null) {
    return <span className="ga-delta ga-delta--flat">—</span>;
  }
  const isUp = delta.changePct > 0;
  const isDown = delta.changePct < 0;
  return (
    <span
      className={`ga-delta ${isUp ? 'ga-delta--up' : isDown ? 'ga-delta--down' : 'ga-delta--flat'}`}
    >
      {isUp ? <TrendingUp size={12} /> : isDown ? <TrendingDown size={12} /> : null}
      {isUp ? '+' : ''}
      {delta.changePct}%
    </span>
  );
}

export function AnalyticsDashboardClient({ initialData }: AnalyticsDashboardClientProps) {
  const [data, setData] = useState<AnalyticsDashboardData>(initialData);
  const [range, setRange] = useState<AnalyticsRange>(initialData.range);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [regionTab, setRegionTab] = useState<'countries' | 'cities'>('countries');

  const fetchAnalytics = useCallback(async (nextRange: AnalyticsRange, refresh = false) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ range: nextRange });
      if (refresh) params.set('refresh', '1');
      const res = await fetch(`/api/admin/analytics?${params.toString()}`, {
        cache: 'no-store',
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || 'Gagal mengambil data Google Analytics.');
      }
      setData(json as AnalyticsDashboardData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan saat memuat data GA4.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setData(initialData);
  }, [initialData]);

  const handleRangeChange = (nextRange: AnalyticsRange) => {
    setRange(nextRange);
    void fetchAnalytics(nextRange, false);
  };

  const maxCountryUsers = Math.max(1, ...data.countries.map((c) => c.activeUsers));
  const maxCityUsers = Math.max(1, ...data.cities.map((c) => c.activeUsers));

  return (
    <div className="ga-dash">
      {/* Header */}
      <div className="ga-header">
        <div>
          <div className="ga-title-row">
            <h1 className="ga-title">Google Analytics</h1>
            {data.mode === 'live' ? (
              <span className="ga-badge ga-badge--live">
                <span className="ga-pulse-dot" />
                Live GA4 · Property {data.propertyId}
              </span>
            ) : (
              <span className="ga-badge ga-badge--demo">
                Demo Preview · GA4 Belum Terkoneksi
              </span>
            )}
            {data.realtimeActiveUsers !== null && (
              <span className="ga-badge">
                <Activity size={13} color="#10b981" />
                {data.realtimeActiveUsers} aktif (30 mnt terakhir)
              </span>
            )}
          </div>
          <p className="ga-subtitle">
            Metrik kunci portfolio: Acquisition, Engagement, Custom Events (Share &amp; Interaksi), dan Peta Region User.
          </p>
        </div>

        <div className="ga-controls">
          <div className="ga-segmented" role="tablist" aria-label="Rentang waktu">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                role="tab"
                aria-selected={range === opt.value}
                className={range === opt.value ? 'is-active' : ''}
                onClick={() => handleRangeChange(opt.value)}
                disabled={loading}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="ga-btn"
            onClick={() => void fetchAnalytics(range, true)}
            disabled={loading}
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            <span>{loading ? 'Memuat...' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {/* Setup Banner when GA4 env vars are missing */}
      {!data.configured && (
        <div className="ga-banner">
          <h4>Hubungkan Google Analytics 4 (GA4 Data API)</h4>
          <p style={{ margin: 0 }}>
            Saat ini dashboard menampilkan <strong>Demo Preview</strong>. Untuk menarik data live langsung dari GA4 property Anda, tambahkan 3 environment variable di <code>.env.local</code> (dan Vercel/hosting production):
          </p>
          <ol>
            <li>
              Buka Google Cloud Console → aktifkan <strong>Google Analytics Data API</strong> → buat <strong>Service Account</strong> &amp; download JSON key.
            </li>
            <li>
              Buka GA4 Admin → <strong>Property Access Management</strong> → tambahkan email Service Account sebagai role <strong>Viewer</strong>.
            </li>
            <li>
              Isi <code>GA4_PROPERTY_ID</code> (angka Property ID), <code>GA4_CLIENT_EMAIL</code>, dan <code>GA4_PRIVATE_KEY</code> di <code>.env.local</code>, lalu restart server.
            </li>
          </ol>
        </div>
      )}

      {error && (
        <div className="ga-banner ga-banner--error">
          <h4>Gagal Menghubungi GA4 Data API</h4>
          <p style={{ margin: 0 }}>{error}</p>
        </div>
      )}

      {data.warnings.map((w, i) => (
        <div key={i} className="ga-banner ga-banner--info">
          <p style={{ margin: 0 }}>{w}</p>
        </div>
      ))}

      {/* KPI Summary Row */}
      <div className="ga-kpi-grid">
        <div className="ga-card">
          <div className="ga-kpi-label">
            <span>Active Users</span>
            <Users size={15} />
          </div>
          <div className="ga-kpi-value">{data.kpis.activeUsers.value.toLocaleString()}</div>
          <div className="ga-kpi-footer">
            <span>{data.kpis.sessions.value.toLocaleString()} sessions</span>
            <DeltaPill delta={data.kpis.activeUsers} />
          </div>
        </div>

        <div className="ga-card">
          <div className="ga-kpi-label">
            <span>Avg Engagement Time</span>
            <Clock size={15} />
          </div>
          <div className="ga-kpi-value">
            {formatDuration(data.kpis.avgEngagementSeconds.value)}
          </div>
          <div className="ga-kpi-footer">
            <span>Rata-rata durasi aktif / user</span>
            <DeltaPill delta={data.kpis.avgEngagementSeconds} />
          </div>
        </div>

        <div className="ga-card">
          <div className="ga-kpi-label">
            <span>Views per User</span>
            <Eye size={15} />
          </div>
          <div className="ga-kpi-value">{data.kpis.viewsPerUser.value.toFixed(2)}</div>
          <div className="ga-kpi-footer">
            <span>{data.kpis.pageViews.value.toLocaleString()} total page views</span>
            <DeltaPill delta={data.kpis.viewsPerUser} />
          </div>
        </div>

        <div className="ga-card">
          <div className="ga-kpi-label">
            <span>Share Button Clicks</span>
            <Share2 size={15} color="#10b981" />
          </div>
          <div className="ga-kpi-value" style={{ color: '#10b981' }}>
            {data.kpis.shareClicks.value.toLocaleString()}
          </div>
          <div className="ga-kpi-footer">
            <span>
              Event article_share
              {(data.customEvents.find((e) => e.eventName === 'article_share')?.realtimeCount ?? 0) > 0
                ? ` · +${data.customEvents.find((e) => e.eventName === 'article_share')?.realtimeCount} live`
                : ''}
            </span>
            <DeltaPill delta={data.kpis.shareClicks} />
          </div>
        </div>
      </div>

      {/* Traffic & Engagement Daily Trend */}
      <div className="ga-card">
        <div className="ga-card-head">
          <div>
            <div className="ga-card-kicker">Engagement &amp; Traffic Trend</div>
            <h3 className="ga-card-title">Tren Active Users &amp; Page Views Harian</h3>
            <p className="ga-card-desc">
              Arahkan kursor ke grafik untuk melihat detail harian pengguna aktif, page views, dan rata-rata engagement time.
            </p>
          </div>
          <BarChart3 size={18} color="var(--theme-elevation-500)" />
        </div>
        <TrafficTrendChart data={data.dailyTrend} />
      </div>

      {/* Acquisition Row: Channel Group + New vs Returning */}
      <div className="ga-grid-2">
        <div className="ga-card">
          <div className="ga-card-head">
            <div>
              <div className="ga-card-kicker">Acquisition · Dari mana mereka datang?</div>
              <h3 className="ga-card-title">Session Default Channel Group</h3>
              <p className="ga-card-desc">
                Distribusi sumber pengunjung &amp; detail platform (Instagram, Facebook, TikTok, LinkedIn, Google, GitHub, dll.).
              </p>
            </div>
          </div>
          <ChannelBarChart channels={data.channels} sources={data.sources} />
        </div>

        <div className="ga-card">
          <div className="ga-card-head">
            <div>
              <div className="ga-card-kicker">Acquisition · Retensi Pembaca</div>
              <h3 className="ga-card-title">New vs Returning Users</h3>
              <p className="ga-card-desc">
                Perbandingan pengunjung baru vs pengunjung yang kembali membaca artikel/portfolio.
              </p>
            </div>
          </div>
          <NewVsReturningDonut items={data.newVsReturning} />
        </div>
      </div>

      {/* Region (Negara & Kota) + Peta Dunia Titik User */}
      <div className="ga-card">
        <div className="ga-card-head">
          <div>
            <div className="ga-card-kicker">Region · Negara &amp; Kota</div>
            <h3 className="ga-card-title">Peta Dunia Titik User &amp; Sebaran Geografis</h3>
            <p className="ga-card-desc">
              Visualisasi lokasi pengunjung berdasarkan negara dan kota dari Google Analytics 4.
            </p>
          </div>
          <Globe size={18} color="#10b981" />
        </div>

        <div className="ga-grid-map">
          <WorldUserMap countries={data.countries} cities={data.cities} />

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              borderRadius: 14,
              border: '1px solid var(--ga-border)',
              background: 'var(--theme-bg)',
              padding: 16,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                marginBottom: 14,
              }}
            >
              <div className="ga-segmented" role="tablist" aria-label="Region breakdown">
                <button
                  type="button"
                  role="tab"
                  aria-selected={regionTab === 'countries'}
                  className={regionTab === 'countries' ? 'is-active' : ''}
                  onClick={() => setRegionTab('countries')}
                >
                  Negara ({data.countries.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={regionTab === 'cities'}
                  className={regionTab === 'cities' ? 'is-active' : ''}
                  onClick={() => setRegionTab('cities')}
                >
                  Kota ({data.cities.length})
                </button>
              </div>
            </div>

            <div className="ga-bar-list" style={{ maxHeight: 370, overflowY: 'auto', paddingRight: 4 }}>
              {regionTab === 'countries' ? (
                data.countries.length > 0 ? (
                  data.countries.slice(0, 15).map((c) => (
                    <div key={c.countryId + c.country} className="ga-bar-row">
                      <div className="ga-bar-meta">
                        <span className="ga-bar-name">
                          <span>{countryCodeToFlag(c.countryId)}</span>
                          <span>{c.country}</span>
                        </span>
                        <span className="ga-bar-nums">
                          <strong>{c.activeUsers.toLocaleString()}</strong> ({c.sharePct}%)
                        </span>
                      </div>
                      <div className="ga-bar-track">
                        <div
                          className="ga-bar-fill"
                          style={{
                            width: `${Math.max(4, (c.activeUsers / maxCountryUsers) * 100)}%`,
                            background: '#10b981',
                          }}
                        />
                      </div>
                    </div>
                  ))
                ) : (
                  <div style={{ fontSize: 12.5, color: 'var(--ga-muted)', padding: '20px 0' }}>
                    Belum ada data negara.
                  </div>
                )
              ) : data.cities.length > 0 ? (
                data.cities.slice(0, 18).map((c) => (
                  <div key={`${c.city}-${c.countryId}`} className="ga-bar-row">
                    <div className="ga-bar-meta">
                      <span className="ga-bar-name">
                        <span>{countryCodeToFlag(c.countryId)}</span>
                        <span>{c.city}</span>
                        <span style={{ fontSize: 11, color: 'var(--ga-muted)', fontWeight: 400 }}>
                          {c.country}
                        </span>
                      </span>
                      <span className="ga-bar-nums">
                        <strong>{c.activeUsers.toLocaleString()}</strong> ({c.sharePct}%)
                      </span>
                    </div>
                    <div className="ga-bar-track">
                      <div
                        className="ga-bar-fill"
                        style={{
                          width: `${Math.max(4, (c.activeUsers / maxCityUsers) * 100)}%`,
                          background: '#3b82f6',
                        }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ fontSize: 12.5, color: 'var(--ga-muted)', padding: '20px 0' }}>
                  Belum ada data kota.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Custom Events & Share Button Clicks */}
      <CustomEventsSection
        events={data.customEvents}
        shareMethods={data.shareMethods}
        topSharedPages={data.topSharedPages}
      />

      {/* Engagement: Top Pages & Articles */}
      <div className="ga-card" style={{ marginBottom: 0 }}>
        <div className="ga-card-head">
          <div>
            <div className="ga-card-kicker">Engagement · Halaman Terpopuler</div>
            <h3 className="ga-card-title">Top Pages &amp; Artikel</h3>
            <p className="ga-card-desc">
              Halaman portofolio dan artikel dengan jumlah views serta durasi baca tertinggi.
            </p>
          </div>
        </div>

        <div className="ga-table-wrap">
          <table className="ga-table">
            <thead>
              <tr>
                <th>Halaman / Artikel</th>
                <th className="ga-num">Page Views</th>
                <th className="ga-num">Active Users</th>
                <th className="ga-num">Avg Engagement</th>
              </tr>
            </thead>
            <tbody>
              {data.topPages.map((page) => (
                <tr key={page.path}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{page.title}</div>
                    <div className="ga-path">{page.path}</div>
                  </td>
                  <td className="ga-num" style={{ fontWeight: 700 }}>
                    {page.views.toLocaleString()}
                  </td>
                  <td className="ga-num">{page.users.toLocaleString()}</td>
                  <td className="ga-num">{formatDuration(page.avgEngagementSeconds)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
