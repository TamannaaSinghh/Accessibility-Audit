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
        <div className="animate-pulse-slow" style={{ fontSize: 18, color: 'var(--text-muted)' }}>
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
    <main style={{ padding: '32px 20px', maxWidth: 1200, margin: '0 auto' }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 32,
        flexWrap: 'wrap',
        gap: 16,
      }}>
        <div>
          <h1 style={{
            fontSize: 28,
            fontWeight: 700,
            background: 'linear-gradient(135deg, var(--primary-light), var(--accent))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: 4,
          }}>
            Accessibility Report
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
            {scan.url}
          </p>
          <p style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 4 }}>
            Scanned {scan.pagesScanned} pages · {scan.issuesFound} issues found · {new Date(scan.createdAt).toLocaleString()}
          </p>
        </div>
        <button
          onClick={() => router.push('/')}
          className="btn-secondary"
        >
          ← New Scan
        </button>
      </div>

      {/* Score + Severity Row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: 20,
        marginBottom: 20,
      }}>
        <ScoreDonut score={scan.score} />
        <SeverityPie data={analytics.severityDistribution} />
      </div>

      {/* Charts Row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
        gap: 20,
        marginBottom: 20,
      }}>
        <IssuesPerPageBar data={analytics.issuesPerPage} />
        <WcagComplianceBar data={analytics.wcagCompliance} />
      </div>

      {/* Download buttons */}
      <div style={{ marginBottom: 20 }}>
        <DownloadButtons scanId={scanId!} />
      </div>

      {/* Issue Explorer */}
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
        <div className="animate-pulse-slow" style={{ fontSize: 18, color: 'var(--text-muted)' }}>
          Loading dashboard...
        </div>
      </div>
    }>
      <DashboardContent />
    </Suspense>
  );
}
