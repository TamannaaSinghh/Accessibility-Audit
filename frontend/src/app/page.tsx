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
    <main className="page-shell" style={{ minHeight: '100vh' }}>
      <section className="fade-in glass-card" style={{ padding: '18px 20px', marginBottom: 22 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: 'linear-gradient(135deg, #2877c8, #5ea0dc)', color: '#fff', display: 'grid', placeItems: 'center', fontSize: 22, fontWeight: 800 }}>
              A
            </div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--accent)' }}>AccessAudit Studio</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Automated WCAG health insights</div>
            </div>
          </div>
          <div className="soft-pill">Live crawler + report export</div>
        </div>
      </section>

      <section className="fade-in-delay" style={{ display: 'grid', gap: 18, marginBottom: 24 }}>
        <div className="glass-card" style={{ padding: '34px clamp(18px, 4vw, 42px)' }}>
          <p className="section-kicker" style={{ marginBottom: 8 }}>Accessibility Quality Gate</p>
          <h1 className="section-title" style={{ marginBottom: 14 }}>
            Audit Any Website with a<br />
            Report-Ready Dashboard
          </h1>
          <p style={{ fontSize: 17, maxWidth: 780, color: 'var(--text-secondary)', lineHeight: 1.65, marginBottom: 24 }}>
            Enter a website URL and run a full accessibility scan with crawler discovery, score analytics, severity
            breakdown, and actionable WCAG recommendations.
          </p>

          <div style={{ padding: 14, border: '1px solid var(--border)', background: 'rgba(244, 248, 252, 0.8)', borderRadius: 16 }}>
            <UrlInput onSubmit={handleScan} loading={loading} />
          </div>

          {error && (
            <div style={{ marginTop: 12, padding: '11px 14px', border: '1px solid rgba(217, 37, 74, 0.3)', borderRadius: 10, color: 'var(--critical)', background: 'rgba(217, 37, 74, 0.08)', fontSize: 13 }}>
              {error}
            </div>
          )}
        </div>
      </section>

      <section className="fade-in-delay" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 14 }}>
        {[
          { icon: '01', title: 'Smart Crawling', desc: 'Discovers linked pages and keeps scan flow structured.' },
          { icon: '02', title: 'Visual Analytics', desc: 'Charts expose severity, score, and WCAG concentration.' },
          { icon: '03', title: 'Developer Context', desc: 'Issue explorer includes selector details and fix references.' },
          { icon: '04', title: 'Export Pipeline', desc: 'Generate PDF and JSON outputs for your audit records.' },
        ].map((feature) => (
          <div key={feature.title} className="glass-card" style={{ padding: 18 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(33, 92, 161, 0.12)', color: 'var(--primary-dark)', display: 'grid', placeItems: 'center', fontWeight: 800, marginBottom: 11 }}>
              {feature.icon}
            </div>
            <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{feature.title}</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.55 }}>{feature.desc}</div>
          </div>
        ))}
      </section>
    </main>
  );
}
