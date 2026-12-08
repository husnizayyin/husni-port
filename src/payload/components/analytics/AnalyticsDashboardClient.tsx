'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  Clock,
  ExternalLink,
  Eye,
  Globe,
  RefreshCw,
  Target,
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
  { value: '7d', label: '7 Days' },
  { value: '28d', label: '28 Days' },
  { value: '90d', label: '90 Days' },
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
  const [selectedCountryId, setSelectedCountryId] = useState<string | null>(null);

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
        throw new Error(json?.error || 'Failed to load Google Analytics data.');
      }
      setData(json as AnalyticsDashboardData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load analytics data.');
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
                Live
              </span>
            ) : (
              <span className="ga-badge ga-badge--demo">
                Demo Preview
              </span>
            )}
            {data.realtimeActiveUsers !== null && (
              <span className="ga-badge">
                <Activity size={13} color="#10b981" />
                {data.realtimeActiveUsers} active now
              </span>
            )}
          </div>
          <p className="ga-subtitle">
            Business owner overview: acquisition quality, engagement rate, key events (CV &amp; contact leads), and visitor locations.
          </p>
        </div>

        <div className="ga-controls">
          {data.propertyId && (
            <a
              href={`https://analytics.google.com/analytics/web/#/analysis/p${data.propertyId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="ga-btn"
              style={{ textDecoration: 'none' }}
            >
              <ExternalLink size={13} />
              <span>GA4 Explore</span>
            </a>
          )}
          <div className="ga-segmented" role="tablist" aria-label="Date range">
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
            <span>{loading ? 'Loading...' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {/* Setup Banner when GA4 env vars are missing */}
      {!data.configured && (
        <div className="ga-banner">
          <h4>Connect Google Analytics 4</h4>
          <p style={{ margin: 0 }}>
            Showing <strong>Demo Preview</strong>. To display live data, add <code>GA4_PROPERTY_ID</code>, <code>GA4_CLIENT_EMAIL</code>, and <code>GA4_PRIVATE_KEY</code> to your environment variables and grant Viewer access to your service account in Google Analytics.
          </p>
        </div>
      )}

      {error && (
        <div className="ga-banner ga-banner--error">
          <h4>Unable to Load Analytics</h4>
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
            <span>Engagement Rate</span>
            <Clock size={15} />
          </div>
          <div className="ga-kpi-value">
            {data.kpis.engagementRatePct.value.toFixed(1)}%
          </div>
          <div className="ga-kpi-footer">
            <span>Avg time {formatDuration(data.kpis.avgEngagementSeconds.value)} / user</span>
            <DeltaPill delta={data.kpis.engagementRatePct} />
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
            <span>Key Events &amp; Leads</span>
            <Target size={15} color="#10b981" />
          </div>
          <div className="ga-kpi-value" style={{ color: '#10b981' }}>
            {data.kpis.keyEvents.value.toLocaleString()}
          </div>
          <div className="ga-kpi-footer">
            <span>
              {data.kpis.leadActions.value.toLocaleString()} CV/contact · {data.kpis.shareClicks.value.toLocaleString()} shares
            </span>
            <DeltaPill delta={data.kpis.keyEvents} />
          </div>
        </div>
      </div>

      {/* Traffic & Engagement Daily Trend */}
      <div className="ga-card">
        <div className="ga-card-head">
          <div>
            <div className="ga-card-kicker">Traffic Trend</div>
            <h3 className="ga-card-title">Daily Active Users &amp; Page Views</h3>
            <p className="ga-card-desc">
              Hover over the chart to inspect daily active users, page views, and average engagement time.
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
              <div className="ga-card-kicker">Acquisition</div>
              <h3 className="ga-card-title">Traffic Sources</h3>
              <p className="ga-card-desc">
                Where visitors come from, broken down by channel and platform (Instagram, Facebook, Google, LinkedIn, etc.).
              </p>
            </div>
          </div>
          <ChannelBarChart channels={data.channels} sources={data.sources} />
        </div>

        <div className="ga-card">
          <div className="ga-card-head">
            <div>
              <div className="ga-card-kicker">Audience</div>
              <h3 className="ga-card-title">New vs Returning Users</h3>
              <p className="ga-card-desc">
                First-time visitors compared to returning readers.
              </p>
            </div>
          </div>
          <NewVsReturningDonut items={data.newVsReturning} />
        </div>
      </div>

      {/* Region (Countries & Cities) + World User Map */}
      <div className="ga-card">
        <div className="ga-card-head">
          <div>
            <div className="ga-card-kicker">Geography</div>
            <h3 className="ga-card-title">Visitor Locations</h3>
            <p className="ga-card-desc">
              Global distribution of active users by country and city.
            </p>
          </div>
          <Globe size={18} color="#10b981" />
        </div>

        <div className="ga-grid-map">
          <WorldUserMap
            countries={data.countries}
            cities={data.cities}
            selectedCountryId={selectedCountryId}
            onSelectCountry={setSelectedCountryId}
          />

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
                flexWrap: 'wrap',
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
                  Countries ({data.countries.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={regionTab === 'cities'}
                  className={regionTab === 'cities' ? 'is-active' : ''}
                  onClick={() => setRegionTab('cities')}
                >
                  Cities ({data.cities.length})
                </button>
              </div>

              {selectedCountryId && (
                <button
                  type="button"
                  className="ga-btn"
                  style={{ padding: '5px 10px', fontSize: 11.5 }}
                  onClick={() => setSelectedCountryId(null)}
                >
                  Worldwide
                </button>
              )}
            </div>

            <div className="ga-bar-list" style={{ maxHeight: 370, overflowY: 'auto', paddingRight: 4 }}>
              {regionTab === 'countries' ? (
                data.countries.length > 0 ? (
                  data.countries.slice(0, 15).map((c) => {
                    const isSelected =
                      selectedCountryId?.toUpperCase() === c.countryId.toUpperCase();
                    return (
                      <button
                        key={c.countryId + c.country}
                        type="button"
                        onClick={() =>
                          setSelectedCountryId(isSelected ? null : c.countryId)
                        }
                        className="ga-bar-row"
                        style={{
                          textAlign: 'left',
                          width: '100%',
                          padding: '7px 8px',
                          borderRadius: 10,
                          border: isSelected
                            ? '1px solid rgba(16, 185, 129, 0.5)'
                            : '1px solid transparent',
                          background: isSelected
                            ? 'rgba(16, 185, 129, 0.1)'
                            : 'transparent',
                          color: 'inherit',
                          cursor: 'pointer',
                          transition: 'background 0.15s ease, border-color 0.15s ease',
                        }}
                      >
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
                      </button>
                    );
                  })
                ) : (
                  <div style={{ fontSize: 12.5, color: 'var(--ga-muted)', padding: '20px 0' }}>
                    No country data available yet.
                  </div>
                )
              ) : data.cities.length > 0 ? (
                data.cities.slice(0, 18).map((c) => {
                  const isSelected =
                    selectedCountryId?.toUpperCase() === c.countryId.toUpperCase();
                  return (
                    <button
                      key={`${c.city}-${c.countryId}`}
                      type="button"
                      onClick={() =>
                        setSelectedCountryId(isSelected ? null : c.countryId)
                      }
                      className="ga-bar-row"
                      style={{
                        textAlign: 'left',
                        width: '100%',
                        padding: '7px 8px',
                        borderRadius: 10,
                        border: isSelected
                          ? '1px solid rgba(59, 130, 246, 0.45)'
                          : '1px solid transparent',
                        background: isSelected
                          ? 'rgba(59, 130, 246, 0.08)'
                          : 'transparent',
                        color: 'inherit',
                        cursor: 'pointer',
                        transition: 'background 0.15s ease, border-color 0.15s ease',
                      }}
                    >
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
                    </button>
                  );
                })
              ) : (
                <div style={{ fontSize: 12.5, color: 'var(--ga-muted)', padding: '20px 0' }}>
                  No city data available yet.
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
            <div className="ga-card-kicker">Engagement</div>
            <h3 className="ga-card-title">Top Pages &amp; Articles</h3>
            <p className="ga-card-desc">
              Most visited pages with active users and average reading time.
            </p>
          </div>
        </div>

        <div className="ga-table-wrap">
          <table className="ga-table">
            <thead>
              <tr>
                <th>Page</th>
                <th className="ga-num">Page Views</th>
                <th className="ga-num">Active Users</th>
                <th className="ga-num">Engagement Rate</th>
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
                  <td
                    className="ga-num"
                    style={{
                      fontWeight: 600,
                      color: page.engagementRatePct >= 60 ? '#10b981' : 'var(--ga-muted)',
                    }}
                  >
                    {page.engagementRatePct.toFixed(1)}%
                  </td>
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
