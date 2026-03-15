'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import ScoreDonut from '@/components/charts/ScoreDonut';
import SeverityPie from '@/components/charts/SeverityPie';
import IssuesPerPageBar from '@/components/charts/IssuesPerPageBar';
import WcagComplianceBar from '@/components/charts/WcagComplianceBar';
import IssueTable from '@/components/issue-table';
import DownloadButtons from '@/components/download-buttons';
import { getScanResults, type ScanResults } from '@/services/api-client';

function DashboardContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const scanId = searchParams.get('scanId');
  const [results, setResults] = useState<ScanResults | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!scanId) {
      setError('No scan ID provided');
      setLoading(false);
      return;
    }

    async function fetchResults() {
      try {
        const data = await getScanResults(scanId!);
        setResults(data);
      } catch {
        setError('Failed to load scan results');
      } finally {
        setLoading(false);
      }
    }

    fetchResults();
  }, [scanId]);

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
      }}>
        <div className="animate-pulse-slow" style={{ fontSize: 18, color: 'var(--text-secondary)' }}>
          Loading results...
        </div>
      </div>
    );
  }

  if (error || !results) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        gap: 16,
      }}>
        <p style={{ color: 'var(--critical)', fontSize: 18 }}>{error || 'No results found'}</p>
        <button onClick={() => router.push('/')} className="btn-primary">
          <span>← Start New Scan</span>
        </button>
      </div>
    );
  }

  const { scan, issues, analytics } = results;

  return (
    <main className="page-shell" style={{ paddingTop: 24 }}>
      <section className="glass-card fade-in" style={{ marginBottom: 20, padding: '20px clamp(16px, 3.5vw, 30px)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 14 }}>
          <div>
            <p className="section-kicker" style={{ marginBottom: 8 }}>Scan Report</p>
            <h1 style={{ fontSize: 'clamp(24px, 3.6vw, 38px)', lineHeight: 1.15, marginBottom: 6 }}>
              Accessibility Dashboard
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, wordBreak: 'break-all' }}>{scan.url}</p>
            <p style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 8 }}>
              Scanned {scan.pagesScanned} pages · {scan.issuesFound} issues · {new Date(scan.createdAt).toLocaleString()}
            </p>
          </div>
          <button onClick={() => router.push('/')} className="btn-secondary">← New Scan</button>
        </div>

        <div style={{ marginTop: 16, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
          <div className="soft-pill" style={{ justifyContent: 'center', width: '100%' }}>Score: {scan.score}/100</div>
          <div className="soft-pill" style={{ justifyContent: 'center', width: '100%' }}>Pages: {scan.pagesScanned}</div>
          <div className="soft-pill" style={{ justifyContent: 'center', width: '100%' }}>Issues: {scan.issuesFound}</div>
        </div>
      </section>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: 20,
        marginBottom: 20,
      }}>
        <ScoreDonut score={scan.score} />
        <SeverityPie data={analytics.severityDistribution} />
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
        gap: 20,
        marginBottom: 20,
      }}>
        <IssuesPerPageBar data={analytics.issuesPerPage} />
        <WcagComplianceBar data={analytics.wcagCompliance} />
      </div>

      <div style={{ marginBottom: 20 }}>
        <DownloadButtons scanId={scanId!} />
      </div>

      <IssueTable issues={issues} />
    </main>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
      }}>
        <div className="animate-pulse-slow" style={{ fontSize: 18, color: 'var(--text-secondary)' }}>
          Loading dashboard...
        </div>
      </div>
    }>
      <DashboardContent />
    </Suspense>
  );
}
