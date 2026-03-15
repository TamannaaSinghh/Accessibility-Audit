'use client';

import { useState } from 'react';

interface UrlInputProps {
  onSubmit: (url: string) => void;
  loading?: boolean;
}

export default function UrlInput({ onSubmit, loading }: UrlInputProps) {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');

  function validate(value: string): boolean {
    try {
      const parsed = new URL(value);
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        setError('Only HTTP and HTTPS URLs are supported');
        return false;
      }
      setError('');
      return true;
    } catch {
      setError('Please enter a valid URL (e.g., https://example.com)');
      return false;
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = url.trim();
    if (!trimmed) {
      setError('Please enter a URL');
      return;
    }
    // Auto-prepend https if missing
    const fullUrl = trimmed.startsWith('http') ? trimmed : `https://${trimmed}`;
    if (validate(fullUrl)) {
      onSubmit(fullUrl);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ width: '100%', maxWidth: 600 }}>
      <div style={{
        display: 'flex',
        gap: 12,
        alignItems: 'stretch',
        flexWrap: 'wrap',
      }}>
        <div style={{ flex: 1, position: 'relative', minWidth: 250 }}>
          <div style={{
            position: 'absolute',
            left: 16,
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--primary-dark)',
            fontSize: 17,
          }}>
            🌐
          </div>
          <input
            id="url-input"
            type="text"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              if (error) setError('');
            }}
            placeholder="https://example.com"
            disabled={loading}
            style={{
              width: '100%',
              padding: '14px 14px 14px 42px',
              borderRadius: 12,
              border: `1px solid ${error ? 'var(--critical)' : 'var(--border)'}`,
              background: 'rgba(255,255,255,0.95)',
              color: 'var(--text-primary)',
              fontSize: 15,
              fontFamily: 'inherit',
              outline: 'none',
              transition: 'all 0.3s ease',
            }}
            onFocus={(e) => {
              e.target.style.borderColor = 'var(--primary)';
              e.target.style.boxShadow = '0 0 0 3px rgba(40, 119, 200, 0.15)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = error ? 'var(--critical)' : 'var(--border)';
              e.target.style.boxShadow = 'none';
            }}
          />
        </div>
        <button
          id="start-scan-btn"
          type="submit"
          disabled={loading}
          className="btn-primary"
          style={{ whiteSpace: 'nowrap', minWidth: 160 }}
        >
          <span>{loading ? '⏳ Starting...' : '🚀 Start Scan'}</span>
        </button>
      </div>
      {error && (
        <p style={{
          color: 'var(--critical)',
          fontSize: 13,
          marginTop: 8,
          paddingLeft: 4,
        }}>
          {error}
        </p>
      )}
    </form>
  );
}
