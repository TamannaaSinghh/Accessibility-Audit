'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import UrlInput from '@/components/url-input';
import { startScan } from '@/services/api-client';

export default function HomePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleScan(url: string) {
    setLoading(true);
    setError('');
    try {
      const result = await startScan(url);
      router.push(`/testing/${result.scanId}`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to start scan';
      setError(message);
      setLoading(false);
    }
  }

  return (
    <main style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      padding: '40px 20px',
    }}>
      {/* Hero */}
      <div className="fade-in" style={{ textAlign: 'center', marginBottom: 48 }}>
        <div style={{
          fontSize: 64,
          marginBottom: 16,
        }}>
          ♿
        </div>
        <h1 style={{
          fontSize: 'clamp(32px, 5vw, 56px)',
          fontWeight: 800,
          lineHeight: 1.1,
          marginBottom: 16,
          background: 'linear-gradient(135deg, var(--primary-light), var(--accent))',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>
          Accessibility Testing<br />Platform
        </h1>
        <p style={{
          fontSize: 18,
          color: 'var(--text-secondary)',
          maxWidth: 500,
          margin: '0 auto',
          lineHeight: 1.6,
        }}>
          Enter any website URL to scan for accessibility issues. Get detailed reports 
          with WCAG compliance insights and developer-friendly fixes.
        </p>
      </div>

      {/* URL Input */}
      <div className="fade-in-delay">
        <UrlInput onSubmit={handleScan} loading={loading} />
      </div>

      {error && (
        <div style={{
          marginTop: 16,
          padding: '12px 20px',
          background: 'rgba(255, 23, 68, 0.1)',
          border: '1px solid rgba(255, 23, 68, 0.3)',
          borderRadius: 10,
          color: 'var(--critical)',
          fontSize: 14,
        }}>
          {error}
        </div>
      )}

      {/* Features */}
      <div className="fade-in-delay" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: 16,
        maxWidth: 700,
        marginTop: 64,
        width: '100%',
      }}>
        {[
          { icon: '🔍', title: 'Auto Crawling', desc: 'Discovers all pages automatically' },
          { icon: '📊', title: 'Visual Dashboard', desc: 'Charts & interactive analytics' },
          { icon: '🛠', title: 'Dev Insights', desc: 'Code-level fixes & WCAG refs' },
          { icon: '📄', title: 'Export Reports', desc: 'Download PDF & JSON reports' },
        ].map((feature) => (
          <div
            key={feature.title}
            className="glass-card"
            style={{ textAlign: 'center', padding: 20 }}
          >
            <div style={{ fontSize: 28, marginBottom: 8 }}>{feature.icon}</div>
            <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{feature.title}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{feature.desc}</div>
          </div>
        ))}
      </div>
    </main>
  );
}
