import React from 'react';

export function AdminLoginLogo() {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: '0.85rem',
        marginBottom: '1.25rem',
      }}
    >
      {/* 64x64 Rounded 14px Monochrome Brand Container */}
      <div
        style={{
          width: 64,
          height: 64,
          borderRadius: 14,
          background: '#0f0f12',
          border: '1px solid #27272a',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.25)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 22,
          fontWeight: 800,
          letterSpacing: '-0.04em',
          color: '#f4f4f5',
        }}
      >
        HZ
      </div>

      {/* Title + ADMIN PORTAL Pill Badge */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.55rem',
          flexWrap: 'wrap',
        }}
      >
        <span
          style={{
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: '-0.02em',
            color: '#f4f4f5',
          }}
        >
          Husni CMS
        </span>
        <span
          style={{
            padding: '2px 9px',
            borderRadius: 9999,
            background: 'rgba(59, 130, 246, 0.15)',
            color: '#60a5fa',
            border: '1px solid rgba(59, 130, 246, 0.3)',
            fontSize: 10.5,
            fontWeight: 600,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
          }}
        >
          ADMIN PORTAL
        </span>
      </div>

      <p
        style={{
          margin: 0,
          fontSize: 13,
          color: '#a1a1aa',
          maxWidth: 320,
          lineHeight: 1.5,
        }}
      >
        Sign in to manage articles, portfolio case studies, career entries, and site settings.
      </p>
    </div>
  );
}

export function AdminNavIcon() {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 28,
        height: 28,
        borderRadius: 6,
        background: 'var(--cms-controls-bg, #0f0f12)',
        border: '1px solid var(--cms-border, #27272a)',
        color: 'var(--cms-text-main, #f4f4f5)',
        fontSize: 12,
        fontWeight: 800,
        letterSpacing: '-0.03em',
      }}
    >
      HZ
    </span>
  );
}
