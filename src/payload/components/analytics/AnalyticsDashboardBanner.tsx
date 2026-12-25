'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, BarChart3 } from 'lucide-react';
import './analytics.css';

export function AnalyticsDashboardBanner() {
  return (
    <div className="ga-dashboard-cta">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: 8,
            background: 'var(--cms-controls-bg, var(--theme-elevation-100))',
            border: '1px solid var(--cms-border, var(--theme-elevation-150))',
            color: 'var(--cms-text-main, var(--theme-text))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <BarChart3 size={18} aria-hidden="true" />
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 14 }}>Google Analytics</div>
          <div style={{ fontSize: 12.5, color: 'var(--theme-elevation-500)' }}>
            View traffic sources, engagement, share clicks, and global visitor locations.
          </div>
        </div>
      </div>

      <Link href="/admin/analytics" className="ga-dashboard-cta-btn">
        <span>Open Analytics</span>
        <ArrowUpRight size={14} />
      </Link>
    </div>
  );
}
