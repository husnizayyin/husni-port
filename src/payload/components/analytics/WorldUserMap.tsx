'use client';

import React, { useMemo, useState } from 'react';
import { geoNaturalEarth1, geoPath, type GeoPermissibleObjects } from 'd3-geo';
import { feature } from 'topojson-client';
import worldAtlas from 'world-atlas/countries-110m.json';
import type { CityMetricItem, CountryMetricItem } from '@/lib/ga4';
import { countryCodeToFlag, ISO2_TO_NUMERIC } from '@/lib/geo-coords';

interface WorldUserMapProps {
  countries: CountryMetricItem[];
  cities: CityMetricItem[];
}

type FocusPreset = 'world' | 'sea' | 'europe' | 'americas';

const MAP_WIDTH = 920;
const MAP_HEIGHT = 460;

const FOCUS_VIEWBOXES: Record<FocusPreset, { label: string; viewBox: string }> = {
  world: { label: 'World', viewBox: `0 0 ${MAP_WIDTH} ${MAP_HEIGHT}` },
  sea: { label: 'Indonesia & SEA', viewBox: '590 190 230 145' },
  europe: { label: 'Europe', viewBox: '380 55 190 120' },
  americas: { label: 'Americas', viewBox: '90 60 280 280' },
};

interface TooltipState {
  xPct: number;
  yPct: number;
  title: string;
  subtitle: string;
  users: number;
  sessions: number;
  sharePct: number;
}

export function WorldUserMap({ countries, cities }: WorldUserMapProps) {
  const [focus, setFocus] = useState<FocusPreset>('world');
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  const { projection, countryPaths } = useMemo(() => {
    const topo = worldAtlas as unknown as Parameters<typeof feature>[0] & {
      objects: { countries: Parameters<typeof feature>[1] };
    };
    const geo = feature(topo, topo.objects.countries) as unknown as GeoPermissibleObjects & {
      features: Array<GeoPermissibleObjects & { id?: string | number; properties?: { name?: string } }>;
    };
    const proj = geoNaturalEarth1().fitExtent(
      [
        [14, 14],
        [MAP_WIDTH - 14, MAP_HEIGHT - 14],
      ],
      geo
    );
    const pathGen = geoPath(proj);
    const paths: Array<{ id: string; name: string; d: string }> = geo.features.map((f) => ({
      id: String(f.id ?? '').padStart(3, '0'),
      name: f.properties?.name || 'Unknown',
      d: pathGen(f) || '',
    }));
    return { projection: proj, countryPaths: paths };
  }, []);

  const countryByNumericId = useMemo(() => {
    const map = new Map<string, CountryMetricItem>();
    for (const c of countries) {
      const numeric = ISO2_TO_NUMERIC[c.countryId.toUpperCase()];
      if (numeric) {
        map.set(numeric, c);
      }
    }
    return map;
  }, [countries]);

  const maxCountryUsers = useMemo(
    () => Math.max(1, ...countries.map((c) => c.activeUsers)),
    [countries]
  );

  const cityMarkers = useMemo(() => {
    const maxCityUsers = Math.max(1, ...cities.map((c) => c.activeUsers));
    return cities
      .map((city) => {
        if (!city.coords) return null;
        const projected = projection(city.coords);
        if (!projected) return null;
        const [x, y] = projected;
        const ratio = city.activeUsers / maxCityUsers;
        const radius = 3.2 + Math.sqrt(ratio) * 6.5;
        return {
          ...city,
          x,
          y,
          radius,
          isTop: ratio >= 0.35,
        };
      })
      .filter((m): m is NonNullable<typeof m> => m !== null);
  }, [cities, projection]);

  const currentViewBox = FOCUS_VIEWBOXES[focus].viewBox;
  const [vbX, vbY, vbW, vbH] = currentViewBox.split(' ').map(Number);

  const toOverlayPercent = (svgX: number, svgY: number) => ({
    xPct: ((svgX - vbX) / vbW) * 100,
    yPct: ((svgY - vbY) / vbH) * 100,
  });

  const markerScale = vbW / MAP_WIDTH;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          flexWrap: 'wrap',
        }}
      >
        <div className="ga-segmented" role="tablist" aria-label="Map region focus">
          {(Object.keys(FOCUS_VIEWBOXES) as FocusPreset[]).map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={focus === key}
              className={focus === key ? 'is-active' : ''}
              onClick={() => {
                setFocus(key);
                setTooltip(null);
              }}
            >
              {FOCUS_VIEWBOXES[key].label}
            </button>
          ))}
        </div>

        <span style={{ fontSize: 11.5, color: 'var(--ga-muted)' }}>
          {cityMarkers.length} kota · {countries.length} negara terpetakan
        </span>
      </div>

      <div className="ga-map-stage" onMouseLeave={() => setTooltip(null)}>
        <svg
          viewBox={currentViewBox}
          className="ga-map-svg"
          role="img"
          aria-label="World map showing active user locations by country and city"
        >
          {/* Subtle ocean gridlines */}
          <defs>
            <radialGradient id="ga-dot-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Country polygons */}
          <g>
            {countryPaths.map((c) => {
              const stat = countryByNumericId.get(c.id);
              const intensity = stat ? 0.16 + (stat.activeUsers / maxCountryUsers) * 0.45 : 0;
              return (
                <path
                  key={c.id + c.name}
                  d={c.d}
                  fill={stat ? `rgba(16, 185, 129, ${intensity.toFixed(2)})` : 'var(--theme-elevation-100)'}
                  stroke="var(--theme-elevation-200)"
                  strokeWidth={0.55 * markerScale}
                  style={{ cursor: stat ? 'pointer' : 'default', transition: 'fill 0.2s ease' }}
                  onMouseEnter={(e) => {
                    if (!stat) return;
                    const rect = e.currentTarget.ownerSVGElement?.getBoundingClientRect();
                    if (!rect) return;
                    setTooltip({
                      xPct: ((e.clientX - rect.left) / rect.width) * 100,
                      yPct: ((e.clientY - rect.top) / rect.height) * 100,
                      title: `${countryCodeToFlag(stat.countryId)} ${stat.country}`,
                      subtitle: 'Country traffic',
                      users: stat.activeUsers,
                      sessions: stat.sessions,
                      sharePct: stat.sharePct,
                    });
                  }}
                />
              );
            })}
          </g>

          {/* User dots per city */}
          <g>
            {cityMarkers.map((marker) => {
              const r = marker.radius * markerScale;
              return (
                <g
                  key={`${marker.city}-${marker.countryId}`}
                  transform={`translate(${marker.x}, ${marker.y})`}
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() => {
                    const pos = toOverlayPercent(marker.x, marker.y);
                    setTooltip({
                      ...pos,
                      title: `${countryCodeToFlag(marker.countryId)} ${marker.city}`,
                      subtitle: marker.country,
                      users: marker.activeUsers,
                      sessions: marker.sessions,
                      sharePct: marker.sharePct,
                    });
                  }}
                >
                  {/* Soft halo */}
                  <circle r={r * 2.4} fill="url(#ga-dot-glow)" />
                  {/* Outer ring for top hubs */}
                  {marker.isTop && (
                    <circle
                      r={r * 1.45}
                      fill="none"
                      stroke="#10b981"
                      strokeOpacity="0.45"
                      strokeWidth={1.1 * markerScale}
                    />
                  )}
                  {/* Core user dot */}
                  <circle
                    r={r}
                    fill="#10b981"
                    stroke="var(--theme-bg)"
                    strokeWidth={1.2 * markerScale}
                  />
                </g>
              );
            })}
          </g>
        </svg>

        {tooltip && (
          <div
            className="ga-map-tooltip"
            style={{
              left: `${Math.min(88, Math.max(12, tooltip.xPct))}%`,
              top: `${Math.min(90, Math.max(18, tooltip.yPct))}%`,
            }}
          >
            <div style={{ fontWeight: 700, fontSize: 13 }}>{tooltip.title}</div>
            <div style={{ opacity: 0.72, fontSize: 11, marginBottom: 6 }}>
              {tooltip.subtitle}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 14 }}>
              <span style={{ opacity: 0.75 }}>Active Users</span>
              <strong>{tooltip.users.toLocaleString()}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 14 }}>
              <span style={{ opacity: 0.75 }}>Sessions</span>
              <strong>{tooltip.sessions.toLocaleString()}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 14 }}>
              <span style={{ opacity: 0.75 }}>Share</span>
              <strong>{tooltip.sharePct}%</strong>
            </div>
          </div>
        )}

        <div className="ga-map-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: '50%',
                  background: '#10b981',
                  display: 'inline-block',
                }}
              />
              Titik User (ukuran = jumlah Active Users per kota)
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span
                style={{
                  width: 12,
                  height: 9,
                  borderRadius: 2,
                  background: 'rgba(16, 185, 129, 0.4)',
                  display: 'inline-block',
                }}
              />
              Intensitas traffic negara
            </span>
          </div>
          <span>Hover titik atau negara untuk detail</span>
        </div>
      </div>
    </div>
  );
}
