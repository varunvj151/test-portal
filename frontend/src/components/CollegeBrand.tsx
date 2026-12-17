import React from 'react';

interface CollegeBrandProps {
  variant?: 'hero' | 'header' | 'sidebar' | 'compact';
  subtitle?: string;
}

export default function CollegeBrand({
  variant = 'header',
  subtitle = 'Department of Artificial Intelligence and Data Science',
}: CollegeBrandProps) {
  if (variant === 'hero') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
        <div
          style={{
            background: '#ffffff',
            border: '1px solid var(--color-border)',
            borderRadius: '14px',
            padding: '8px 10px',
            boxShadow: '0 4px 16px rgba(15, 23, 42, 0.08)',
            marginBottom: 'var(--space-4)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <img
            src="/college-logo.png"
            alt="Hindusthan Institute of Technology Logo"
            style={{ height: '76px', width: 'auto', objectFit: 'contain', display: 'block' }}
          />
        </div>
        <h1
          style={{
            fontSize: '1.25rem',
            fontWeight: 800,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            color: '#0f172a',
            lineHeight: 1.25,
            marginBottom: 'var(--space-2)',
          }}
        >
          Hindusthan Institute of Technology
        </h1>
        <div
          style={{
            display: 'inline-block',
            fontSize: '0.8125rem',
            fontWeight: 600,
            color: '#1d4ed8',
            background: '#eff6ff',
            border: '1px solid #bfdbfe',
            borderRadius: '9999px',
            padding: '4px 14px',
            letterSpacing: '0.01em',
          }}
        >
          {subtitle}
        </div>
      </div>
    );
  }

  if (variant === 'sidebar') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div
          style={{
            background: '#ffffff',
            borderRadius: '8px',
            padding: '3px 4px',
            border: '1px solid var(--color-border)',
            flexShrink: 0,
          }}
        >
          <img
            src="/college-logo.png"
            alt="Hindusthan Institute of Technology Logo"
            style={{ height: '38px', width: 'auto', objectFit: 'contain', display: 'block' }}
          />
        </div>
        <div style={{ minWidth: 0 }}>
          <h2 style={{ fontSize: '0.875rem', fontWeight: 700, color: '#ffffff', lineHeight: 1.25 }}>
            Hindusthan Institute of Technology
          </h2>
          <p style={{ fontSize: '0.72rem', fontWeight: 600, color: '#93c5fd', marginTop: '3px' }}>
            Contest Admin — AI &amp; DS
          </p>
        </div>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <img
          src="/college-logo.png"
          alt="Hindusthan Institute of Technology Logo"
          style={{
            height: '32px',
            width: 'auto',
            objectFit: 'contain',
            background: '#ffffff',
            borderRadius: '5px',
            padding: '2px',
            border: '1px solid var(--color-border)',
            display: 'block',
          }}
        />
        <div>
          <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0f172a', lineHeight: 1.15 }}>
            Debugging Contest
          </div>
          <div style={{ fontSize: '0.6875rem', fontWeight: 600, color: '#1d4ed8', lineHeight: 1.2 }}>
            Hindusthan Institute of Technology • AI &amp; DS
          </div>
        </div>
      </div>
    );
  }

  // Default: 'header'
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
      <div
        style={{
          background: '#ffffff',
          border: '1px solid var(--color-border)',
          borderRadius: '10px',
          padding: '4px 6px',
          boxShadow: '0 2px 8px rgba(15, 23, 42, 0.06)',
          flexShrink: 0,
        }}
      >
        <img
          src="/college-logo.png"
          alt="Hindusthan Institute of Technology Logo"
          style={{ height: '48px', width: 'auto', objectFit: 'contain', display: 'block' }}
        />
      </div>
      <div>
        <div
          style={{
            fontSize: '1.0625rem',
            fontWeight: 800,
            letterSpacing: '0.03em',
            textTransform: 'uppercase',
            color: '#0f172a',
            lineHeight: 1.2,
          }}
        >
          Hindusthan Institute of Technology
        </div>
        <div
          style={{
            fontSize: '0.8125rem',
            fontWeight: 600,
            color: '#1d4ed8',
            marginTop: '2px',
            letterSpacing: '0.01em',
          }}
        >
          {subtitle}
        </div>
      </div>
    </div>
  );
}
