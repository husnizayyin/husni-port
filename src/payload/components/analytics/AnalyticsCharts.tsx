'use client';

import React, { useState } from 'react';
import type {
  ChannelGroupItem,
  DailyTrendPoint,
  NewVsReturningItem,
  SharedArticleItem,
  ShareMethodItem,
  SourcePlatformItem,
  TrackedEventItem,
} from '@/lib/ga4';

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${secs.toString().padStart(2, '0')}s`;
}

const CHANNEL_COLORS = [
  '#10b981',
  '#3b82f6',
  '#8b5cf6',
  '#f59e0b',
  '#ec4899',
  '#06b6d4',
  '#64748b',
];

export function TrafficTrendChart({ data }: { data: DailyTrendPoint[] }) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (!data.length) {
    return (
      <div style={{ padding: '36px 0', textAlign: 'center', color: 'var(--ga-muted)', fontSize: 13 }}>
        No daily traffic data available for this period.
      </div>
    );
  }

  const W = 860;
  const H = 240;
  const padL = 44;
  const padR = 16;
  const padT = 18;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const maxY = Math.max(
    10,
    ...data.map((d) => Math.max(d.pageViews, d.activeUsers))
  );
  const niceMax = Math.ceil(maxY / 10) * 10;

  const xAt = (i: number) =>
    data.length === 1 ? padL + plotW / 2 : padL + (i / (data.length - 1)) * plotW;
  const yAt = (val: number) => padT + plotH - (val / niceMax) * plotH;

  const buildLine = (values: number[]) =>
    values.map((v, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yAt(v).toFixed(1)}`).join(' ');

  const buildArea = (values: number[]) => {
    const line = buildLine(values);
    const lastX = xAt(values.length - 1).toFixed(1);
    const firstX = xAt(0).toFixed(1);
    const baseY = (padT + plotH).toFixed(1);
    return `${line} L ${lastX} ${baseY} L ${firstX} ${baseY} Z`;
  };

  const viewsPath = buildLine(data.map((d) => d.pageViews));
  const viewsArea = buildArea(data.map((d) => d.pageViews));
  const usersPath = buildLine(data.map((d) => d.activeUsers));
  const usersArea = buildArea(data.map((d) => d.activeUsers));

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(niceMax * t));
  const xStep = Math.max(1, Math.ceil(data.length / 7));

  const hovered = hoverIdx !== null ? data[hoverIdx] : null;

  return (
    <div style={{ position: 'relative' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          marginBottom: 10,
          fontSize: 12,
          color: 'var(--ga-muted)',
          flexWrap: 'wrap',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 10, height: 3, borderRadius: 2, background: '#3b82f6' }} />
          Page Views
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 10, height: 3, borderRadius: 2, background: '#10b981' }} />
          Active Users
        </span>
        {hovered && (
          <span style={{ marginLeft: 'auto', color: 'var(--ga-text)', fontWeight: 600 }}>
            {hovered.label}: {hovered.activeUsers.toLocaleString()} users ·{' '}
            {hovered.pageViews.toLocaleString()} views · avg {formatDuration(hovered.avgEngagementSeconds)}
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        style={{ width: '100%', height: 'auto', display: 'block' }}
        onMouseLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id="ga-views-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="ga-users-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Horizontal gridlines + Y labels */}
        {yTicks.map((tick) => {
          const y = yAt(tick);
          return (
            <g key={tick}>
              <line
                x1={padL}
                x2={W - padR}
                y1={y}
                y2={y}
                stroke="var(--theme-elevation-150)"
                strokeDasharray="3 3"
              />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="10.5"
                fill="var(--theme-elevation-500)"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {/* Area & Line Series */}
        <path d={viewsArea} fill="url(#ga-views-fill)" />
        <path d={viewsPath} fill="none" stroke="#3b82f6" strokeWidth="2.2" strokeLinejoin="round" />

        <path d={usersArea} fill="url(#ga-users-fill)" />
        <path d={usersPath} fill="none" stroke="#10b981" strokeWidth="2.4" strokeLinejoin="round" />

        {/* X axis labels */}
        {data.map((d, i) => {
          if (i % xStep !== 0 && i !== data.length - 1) return null;
          return (
            <text
              key={d.date}
              x={xAt(i)}
              y={H - 8}
              textAnchor="middle"
              fontSize="10.5"
              fill="var(--theme-elevation-500)"
            >
              {d.label}
            </text>
          );
        })}

        {/* Hover crosshair & dots */}
        {hoverIdx !== null && hovered && (
          <g>
            <line
              x1={xAt(hoverIdx)}
              x2={xAt(hoverIdx)}
              y1={padT}
              y2={padT + plotH}
              stroke="var(--theme-elevation-400)"
              strokeDasharray="3 3"
            />
            <circle
              cx={xAt(hoverIdx)}
              cy={yAt(hovered.pageViews)}
              r="4.5"
              fill="#3b82f6"
              stroke="var(--theme-bg)"
              strokeWidth="2"
            />
            <circle
              cx={xAt(hoverIdx)}
              cy={yAt(hovered.activeUsers)}
              r="4.5"
              fill="#10b981"
              stroke="var(--theme-bg)"
              strokeWidth="2"
            />
          </g>
        )}

        {/* Invisible hover columns */}
        {data.map((d, i) => {
          const colW = plotW / Math.max(1, data.length);
          return (
            <rect
              key={`hit-${d.date}`}
              x={xAt(i) - colW / 2}
              y={padT}
              width={colW}
              height={plotH}
              fill="transparent"
              onMouseEnter={() => setHoverIdx(i)}
            />
          );
        })}
      </svg>
    </div>
  );
}

const PLATFORM_COLORS: Record<string, string> = {
  instagram: '#E1306C',
  facebook: '#1877F2',
  tiktok: '#14b8a6',
  linkedin: '#0A66C2',
  x: '#64748b',
  threads: '#8b5cf6',
  youtube: '#EF4444',
  whatsapp: '#22C55E',
  github: '#6366f1',
  google: '#4285F4',
  bing: '#0ea5e9',
  chatgpt: '#10b981',
  direct: '#10b981',
};

export function ChannelBarChart({
  channels,
  sources = [],
}: {
  channels: ChannelGroupItem[];
  sources?: SourcePlatformItem[];
}) {
  const [viewMode, setViewMode] = useState<'channel' | 'platform'>('channel');

  if (!channels.length) {
    return (
      <div style={{ padding: '24px 0', textAlign: 'center', color: 'var(--ga-muted)', fontSize: 13 }}>
        No traffic source data available for this period.
      </div>
    );
  }

  const maxSessions = Math.max(1, ...channels.map((c) => c.sessions));
  const maxSourceSessions = Math.max(1, ...sources.map((s) => s.sessions));

  return (
    <div>
      {sources.length > 0 && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 14 }}>
          <div className="ga-segmented" role="tablist" aria-label="Traffic source view">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'channel'}
              className={viewMode === 'channel' ? 'is-active' : ''}
              onClick={() => setViewMode('channel')}
            >
              By Channel
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'platform'}
              className={viewMode === 'platform' ? 'is-active' : ''}
              onClick={() => setViewMode('platform')}
            >
              By Platform ({sources.length})
            </button>
          </div>
        </div>
      )}

      {viewMode === 'channel' ? (
        <div className="ga-bar-list">
          {channels.map((ch, idx) => (
            <div key={ch.channel} className="ga-bar-row">
              <div className="ga-bar-meta">
                <span className="ga-bar-name">
                  <span
                    style={{
                      width: 9,
                      height: 9,
                      borderRadius: 3,
                      background: CHANNEL_COLORS[idx % CHANNEL_COLORS.length],
                      flexShrink: 0,
                    }}
                  />
                  {ch.channel}
                </span>
                <span className="ga-bar-nums">
                  <strong>{ch.sessions.toLocaleString()}</strong> sessions ·{' '}
                  {ch.activeUsers.toLocaleString()} users ({ch.sharePct}%) ·{' '}
                  <span style={{ color: ch.engagementRatePct >= 60 ? '#10b981' : 'var(--ga-muted)', fontWeight: 600 }}>
                    {ch.engagementRatePct}% eng
                  </span>
                </span>
              </div>
              <div className="ga-bar-track">
                <div
                  className="ga-bar-fill"
                  style={{
                    width: `${Math.max(3, (ch.sessions / maxSessions) * 100)}%`,
                    background: CHANNEL_COLORS[idx % CHANNEL_COLORS.length],
                  }}
                />
              </div>

              {ch.sources && ch.sources.length > 0 && !(ch.sources.length === 1 && ch.sources[0].source === 'direct') && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                  {ch.sources.slice(0, 6).map((src) => (
                    <span
                      key={`${ch.channel}-${src.source}`}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        padding: '2px 8px',
                        borderRadius: 999,
                        fontSize: 11,
                        background: 'var(--ga-surface-2)',
                        border: '1px solid var(--ga-border)',
                        color: 'var(--ga-text)',
                      }}
                    >
                      <span
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: '50%',
                          background: PLATFORM_COLORS[src.source] || CHANNEL_COLORS[idx % CHANNEL_COLORS.length],
                        }}
                      />
                      <span>{src.label}</span>
                      <strong style={{ fontVariantNumeric: 'tabular-nums', color: 'var(--ga-muted)' }}>
                        {src.sessions}
                      </strong>
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="ga-bar-list">
          {sources.slice(0, 10).map((src, idx) => {
            const color = PLATFORM_COLORS[src.source] || CHANNEL_COLORS[idx % CHANNEL_COLORS.length];
            return (
              <div key={src.source} className="ga-bar-row">
                <div className="ga-bar-meta">
                  <span className="ga-bar-name">
                    <span
                      style={{
                        width: 9,
                        height: 9,
                        borderRadius: 3,
                        background: color,
                        flexShrink: 0,
                      }}
                    />
                    <span>{src.label}</span>
                    <span style={{ fontSize: 11, color: 'var(--ga-muted)', fontWeight: 400 }}>
                      {src.channel}
                    </span>
                  </span>
                  <span className="ga-bar-nums">
                    <strong>{src.sessions.toLocaleString()}</strong> sessions ·{' '}
                    {src.activeUsers.toLocaleString()} users ({src.sharePct}%) ·{' '}
                    <span style={{ color: src.engagementRatePct >= 60 ? '#10b981' : 'var(--ga-muted)', fontWeight: 600 }}>
                      {src.engagementRatePct}% eng
                    </span>
                  </span>
                </div>
                <div className="ga-bar-track">
                  <div
                    className="ga-bar-fill"
                    style={{
                      width: `${Math.max(3, (src.sessions / maxSourceSessions) * 100)}%`,
                      background: color,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function NewVsReturningDonut({ items }: { items: NewVsReturningItem[] }) {
  const newItem = items.find((i) => i.type === 'new') ?? {
    type: 'new' as const,
    label: 'New Users',
    activeUsers: 0,
    sessions: 0,
    sharePct: 0,
  };
  const retItem = items.find((i) => i.type === 'returning') ?? {
    type: 'returning' as const,
    label: 'Returning Users',
    activeUsers: 0,
    sessions: 0,
    sharePct: 0,
  };

  const total = newItem.activeUsers + retItem.activeUsers;
  const r = 64;
  const circumference = 2 * Math.PI * r;
  const newFraction = total > 0 ? newItem.activeUsers / total : 0;
  const newStroke = newFraction * circumference;
  const retStroke = circumference - newStroke;

  return (
    <div className="ga-donut-wrap">
      <svg width="168" height="168" viewBox="0 0 168 168" style={{ flexShrink: 0 }}>
        <circle
          cx="84"
          cy="84"
          r={r}
          fill="none"
          stroke="var(--theme-elevation-150)"
          strokeWidth="18"
        />
        {total > 0 && (
          <>
            <circle
              cx="84"
              cy="84"
              r={r}
              fill="none"
              stroke="#3b82f6"
              strokeWidth="18"
              strokeDasharray={`${newStroke} ${circumference}`}
              strokeLinecap="butt"
              transform="rotate(-90 84 84)"
            />
            <circle
              cx="84"
              cy="84"
              r={r}
              fill="none"
              stroke="#10b981"
              strokeWidth="18"
              strokeDasharray={`${retStroke} ${circumference}`}
              strokeDashoffset={-newStroke}
              strokeLinecap="butt"
              transform="rotate(-90 84 84)"
            />
          </>
        )}
        <text
          x="84"
          y="80"
          textAnchor="middle"
          fontSize="22"
          fontWeight="700"
          fill="var(--theme-text)"
        >
          {total.toLocaleString()}
        </text>
        <text
          x="84"
          y="98"
          textAnchor="middle"
          fontSize="11"
          fill="var(--theme-elevation-500)"
        >
          Total Users
        </text>
      </svg>

      <div className="ga-donut-legend">
        <div className="ga-donut-item">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="ga-donut-swatch" style={{ background: '#3b82f6' }} />
            <div>
              <div style={{ fontWeight: 700, fontSize: 13 }}>New Users</div>
              <div style={{ fontSize: 11.5, color: 'var(--ga-muted)' }}>
                {newItem.sessions.toLocaleString()} sessions
              </div>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontWeight: 700, fontSize: 15, fontVariantNumeric: 'tabular-nums' }}>
              {newItem.activeUsers.toLocaleString()}
            </div>
            <div style={{ fontSize: 11.5, color: '#3b82f6', fontWeight: 600 }}>
              {newItem.sharePct}%
            </div>
          </div>
        </div>

        <div className="ga-donut-item">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="ga-donut-swatch" style={{ background: '#10b981' }} />
            <div>
              <div style={{ fontWeight: 700, fontSize: 13 }}>Returning Users</div>
              <div style={{ fontSize: 11.5, color: 'var(--ga-muted)' }}>
                {retItem.sessions.toLocaleString()} sessions
              </div>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontWeight: 700, fontSize: 15, fontVariantNumeric: 'tabular-nums' }}>
              {retItem.activeUsers.toLocaleString()}
            </div>
            <div style={{ fontSize: 11.5, color: '#10b981', fontWeight: 600 }}>
              {retItem.sharePct}%
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CustomEventsSection({
  events,
  shareMethods,
  topSharedPages,
}: {
  events: TrackedEventItem[];
  shareMethods: ShareMethodItem[];
  topSharedPages: SharedArticleItem[];
}) {
  const shareEvent = events.find((e) => e.eventName === 'article_share');
  const cvEvent = events.find((e) => e.eventName === 'cv_download');
  const legacyResumeEvent = events.find((e) => e.eventName === 'click_resume');
  const contactEvent = events.find((e) => e.eventName === 'contact_click');
  const read75Event = events.find((e) => e.eventName === 'article_read_75');
  const shareRealtime = shareEvent?.realtimeCount ?? 0;
  const maxEventCount = Math.max(
    1,
    ...events.map((e) => Math.max(e.count, e.realtimeCount ?? 0))
  );

  const keyEventCards = [
    {
      label: 'CV Downloads',
      value: (cvEvent?.count ?? 0) + (legacyResumeEvent?.count ?? 0),
      realtime: (cvEvent?.realtimeCount ?? 0) + (legacyResumeEvent?.realtimeCount ?? 0),
      color: '#10b981',
    },
    {
      label: 'Contact & Social Clicks',
      value: contactEvent?.count ?? 0,
      realtime: contactEvent?.realtimeCount ?? 0,
      color: '#3b82f6',
    },
    {
      label: 'Article Read ≥ 75%',
      value: read75Event?.count ?? 0,
      realtime: read75Event?.realtimeCount ?? 0,
      color: '#8b5cf6',
    },
    {
      label: 'Article Shares',
      value: shareEvent?.count ?? 0,
      realtime: shareRealtime,
      color: '#f59e0b',
    },
  ];

  return (
    <div className="ga-card">
      <div className="ga-card-head">
        <div>
          <div className="ga-card-kicker">Business Key Events &amp; Interactions</div>
          <h3 className="ga-card-title">Leads, Key Events &amp; Share Clicks</h3>
          <p className="ga-card-desc">
            GA4 Key Events (CV downloads, contact clicks, deep article reads, and shares) alongside all tracked actions.
          </p>
        </div>
      </div>

      {/* Business Key Events Strip */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
          gap: 12,
          marginBottom: 16,
        }}
      >
        {keyEventCards.map((card) => (
          <div
            key={card.label}
            style={{
              borderRadius: 12,
              border: '1px solid var(--ga-border)',
              background: 'var(--ga-surface-2)',
              padding: '12px 14px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
              <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--ga-muted)' }}>
                {card.label}
              </span>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  color: card.color,
                  background: `${card.color}1A`,
                  padding: '2px 6px',
                  borderRadius: 999,
                }}
              >
                Key Event
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 6 }}>
              <span style={{ fontSize: 22, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: 'var(--ga-text)' }}>
                {card.value.toLocaleString()}
              </span>
              {card.realtime > 0 && (
                <span style={{ fontSize: 11, fontWeight: 700, color: '#10b981' }}>
                  +{card.realtime} live
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Highlighted Share Button Clicks Panel */}
      <div className="ga-share-hero">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#10b981' }}>
              Article Shares
            </span>
            {shareRealtime > 0 && (
              <span className="ga-badge ga-badge--live" style={{ padding: '2px 8px' }}>
                <span className="ga-pulse-dot" />
                +{shareRealtime} live (30m)
              </span>
            )}
          </div>
          <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em', marginTop: 4, fontVariantNumeric: 'tabular-nums' }}>
            {(shareEvent?.count ?? 0).toLocaleString()} share clicks
          </div>
          <div style={{ fontSize: 12.5, color: 'var(--ga-muted)', marginTop: 2 }}>
            From <strong style={{ color: 'var(--ga-text)' }}>{(shareEvent?.users ?? 0).toLocaleString()}</strong> unique visitors
            {shareRealtime > 0 && (shareEvent?.count ?? 0) === 0
              ? ' · Recent clicks will appear in totals shortly.'
              : ''}
          </div>
        </div>

        {shareMethods.length > 0 && (
          <div className="ga-pill-grid">
            {shareMethods.map((m) => (
              <span key={m.method} className="ga-method-pill">
                <span>{m.label}</span>
                <strong>{m.count.toLocaleString()}</strong>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="ga-grid-2" style={{ marginBottom: 0 }}>
        {/* All Real Events Bar Chart */}
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 12 }}>
            Tracked Actions
          </div>
          <div className="ga-bar-list">
            {events.map((ev) => {
              const rt = ev.realtimeCount ?? 0;
              const displayVal = Math.max(ev.count, rt);
              return (
                <div key={ev.eventName} className="ga-bar-row">
                  <div className="ga-bar-meta">
                    <span className="ga-bar-name" title={ev.description}>
                      <span>{ev.label}</span>
                      {ev.isKeyEvent && (
                        <span
                          style={{
                            fontSize: 10,
                            fontWeight: 700,
                            color: '#f59e0b',
                            background: 'rgba(245, 158, 11, 0.14)',
                            padding: '1px 6px',
                            borderRadius: 999,
                          }}
                        >
                          Key Event
                        </span>
                      )}
                      {rt > 0 && (
                        <span
                          style={{
                            fontSize: 10.5,
                            fontWeight: 700,
                            color: '#10b981',
                            background: 'rgba(16, 185, 129, 0.14)',
                            padding: '1px 6px',
                            borderRadius: 999,
                          }}
                        >
                          +{rt} live
                        </span>
                      )}
                    </span>
                    <span className="ga-bar-nums">
                      <strong>{ev.count.toLocaleString()}</strong> clicks · {ev.users.toLocaleString()} users
                    </span>
                  </div>
                  <div className="ga-bar-track">
                    <div
                      className="ga-bar-fill"
                      style={{
                        width: `${displayVal > 0 ? Math.max(4, (displayVal / maxEventCount) * 100) : 0}%`,
                        background: ev.isKeyEvent ? '#10b981' : '#3b82f6',
                        opacity: ev.count === 0 && rt > 0 ? 0.6 : 1,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Most Shared Articles */}
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 12 }}>
            Most Shared Articles
          </div>
          {topSharedPages.length > 0 ? (
            <div className="ga-table-wrap">
              <table className="ga-table">
                <thead>
                  <tr>
                    <th>Article</th>
                    <th className="ga-num">Shares</th>
                    <th className="ga-num">Users</th>
                  </tr>
                </thead>
                <tbody>
                  {topSharedPages.map((p) => (
                    <tr key={p.path}>
                      <td>
                        <div style={{ fontWeight: 600, fontSize: 12.5 }}>{p.title}</div>
                        <div className="ga-path">{p.path}</div>
                      </td>
                      <td className="ga-num" style={{ fontWeight: 700, color: '#10b981' }}>
                        {p.shares.toLocaleString()}
                      </td>
                      <td className="ga-num">{p.users.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : shareRealtime > 0 ? (
            <div style={{ padding: '16px 0', color: 'var(--ga-muted)', fontSize: 12.5, lineHeight: 1.6 }}>
              <strong style={{ color: '#10b981' }}>
                +{shareRealtime} recent share {shareRealtime === 1 ? 'click' : 'clicks'} recorded.
              </strong>{' '}
              Per-article share rankings update automatically once Google Analytics finishes processing daily data.
            </div>
          ) : (
            <div style={{ padding: '24px 0', color: 'var(--ga-muted)', fontSize: 12.5 }}>
              No article shares recorded in this date range yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
