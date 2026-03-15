'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import ScanProgress from '@/components/scan-progress';
import { getScanStatus, type ScanStatus } from '@/services/api-client';

interface TestingPageProps {
  params: Promise<{ scanId: string }>;
}

export default function TestingPage({ params }: TestingPageProps) {
  const { scanId } = use(params);
  const router = useRouter();
  const [status, setStatus] = useState<ScanStatus | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let interval: NodeJS.Timeout;

    async function pollStatus() {
      try {
        const data = await getScanStatus(scanId);
        setStatus(data);

        if (data.status === 'completed') {
          // Wait a moment then redirect to dashboard
          setTimeout(() => {
            router.push(`/dashboard?scanId=${scanId}`);
          }, 2000);
        } else if (data.status === 'failed') {
          setError(data.url ? `Scan failed for ${data.url}` : 'Scan failed');
        }
      } catch {
        setError('Unable to connect to the server. Please check that the backend is running.');
      }
    }

    // Poll immediately
    pollStatus();

    // Then poll every 2 seconds
    interval = setInterval(pollStatus, 2000);

    return () => clearInterval(interval);
  }, [scanId, router]);

  return (
    <main style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      padding: '40px 20px',
    }}>
      <div style={{ textAlign: 'center', marginBottom: 40 }}>
        <h1 style={{
          fontSize: 28,
          fontWeight: 700,
          background: 'linear-gradient(135deg, var(--primary-light), var(--accent))',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: 8,
        }}>
          {status?.status === 'completed' ? '✅ Scan Complete!' : '🔍 Scanning Website'}
        </h1>
        {status && (
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
            {status.url}
          </p>
        )}
      </div>

      {status ? (
        <ScanProgress
          pagesDiscovered={status.pagesDiscovered}
          pagesScanned={status.pagesScanned}
          issuesFound={status.issuesFound}
          status={status.status}
        />
      ) : (
        <div className="animate-pulse-slow" style={{ color: 'var(--text-muted)' }}>
          Connecting to server...
        </div>
      )}

      {status?.status === 'completed' && (
        <p className="fade-in" style={{
          marginTop: 24,
          color: 'var(--text-secondary)',
          fontSize: 14,
        }}>
          Redirecting to dashboard...
        </p>
      )}

      {error && (
        <div style={{
          marginTop: 24,
          padding: '16px 24px',
          background: 'rgba(255, 23, 68, 0.1)',
          border: '1px solid rgba(255, 23, 68, 0.3)',
          borderRadius: 10,
          color: 'var(--critical)',
          fontSize: 14,
          textAlign: 'center',
          maxWidth: 500,
        }}>
          {error}
          <button
            onClick={() => router.push('/')}
            className="btn-secondary"
            style={{ display: 'block', margin: '12px auto 0' }}
          >
            ← Try Again
          </button>
        </div>
      )}
    </main>
  );
}
