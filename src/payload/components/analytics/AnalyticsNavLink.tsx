'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3 } from 'lucide-react';
import './analytics.css';

export function AnalyticsNavLink() {
  const pathname = usePathname();
  const isActive = pathname === '/admin/analytics' || pathname?.startsWith('/admin/analytics/');

  return (
    <div className="ga-nav-section">
      <div className="ga-nav-group-label">Insights</div>
      <Link
        href="/admin/analytics"
        className={`ga-nav-link ${isActive ? 'is-active' : ''}`}
      >
        <BarChart3 size={15} aria-hidden="true" />
        <span>Google Analytics</span>
      </Link>
    </div>
  );
}
