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
      {/* 56x56 Rounded Monochrome Brand Container */}
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: 12,
          background: 'var(--cms-controls-bg, #0f0f12)',
          border: '1px solid var(--cms-border, #27272a)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 20,
          fontWeight: 800,
          letterSpacing: '-0.04em',
          color: 'var(--cms-text-main, #f4f4f5)',
        }}
      >
        HZ
      </div>

      {/* Title */}
      <span
        style={{
          fontSize: 18,
          fontWeight: 700,
          letterSpacing: '-0.02em',
          color: 'var(--cms-text-main, #f4f4f5)',
        }}
      >
        Husni CMS
      </span>

      <p
        style={{
          margin: 0,
          fontSize: 13,
          color: 'var(--cms-text-muted, #a1a1aa)',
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
        width: 24,
        height: 24,
        minWidth: 24,
        flexShrink: 0,
        borderRadius: 6,
        background: 'var(--cms-controls-bg, #0f0f12)',
        border: '1px solid var(--cms-border, #27272a)',
        color: 'var(--cms-text-main, #f4f4f5)',
        fontSize: 10.5,
        fontWeight: 800,
        letterSpacing: '-0.03em',
        lineHeight: 1,
      }}
    >
      HZ
    </span>
  );
}
