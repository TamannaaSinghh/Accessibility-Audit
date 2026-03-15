'use client';

interface ScanProgressProps {
  pagesDiscovered: number;
  pagesScanned: number;
  issuesFound: number;
  status: string;
}

export default function ScanProgress({
  pagesDiscovered,
  pagesScanned,
  issuesFound,
  status,
}: ScanProgressProps) {
  const progress = pagesDiscovered > 0
    ? Math.round((pagesScanned / pagesDiscovered) * 100)
    : 0;

  return (
    <div className="fade-in" style={{ width: '100%', maxWidth: 600 }}>
      {/* Scanning animation */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        marginBottom: 32,
      }}>
        <div style={{
          width: 12,
          height: 12,
          borderRadius: '50%',
          background: status === 'running' ? 'var(--primary)' : status === 'completed' ? 'var(--minor)' : 'var(--serious)',
          boxShadow: status === 'running' ? '0 0 20px var(--primary)' : 'none',
          animation: status === 'running' ? 'pulse 1.5s ease-in-out infinite' : 'none',
        }} />
        <span style={{
          fontSize: 20,
          fontWeight: 600,
          color: 'var(--text-primary)',
        }}>
          {status === 'running' ? 'Scanning Website...' : 
           status === 'completed' ? 'Scan Complete!' : 
           status === 'failed' ? 'Scan Failed' : 'Preparing...'}
        </span>
      </div>

      {/* Progress bar */}
      <div className="progress-bar-container" style={{ marginBottom: 24 }}>
        <div
          className="progress-bar-fill"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: 16,
      }}>
        <div className="glass-card" style={{ textAlign: 'center', padding: 20 }}>
          <div style={{
            fontSize: 36,
            fontWeight: 800,
            background: 'linear-gradient(135deg, var(--primary), var(--accent))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            {pagesDiscovered}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4, textTransform: 'uppercase', letterSpacing: 1 }}>
            Pages Discovered
          </div>
        </div>

        <div className="glass-card" style={{ textAlign: 'center', padding: 20 }}>
          <div style={{
            fontSize: 36,
            fontWeight: 800,
            background: 'linear-gradient(135deg, #00c853, #69f0ae)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            {pagesScanned}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4, textTransform: 'uppercase', letterSpacing: 1 }}>
            Pages Scanned
          </div>
        </div>

        <div className="glass-card" style={{ textAlign: 'center', padding: 20 }}>
          <div style={{
            fontSize: 36,
            fontWeight: 800,
            background: 'linear-gradient(135deg, var(--critical), var(--serious))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            {issuesFound}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4, textTransform: 'uppercase', letterSpacing: 1 }}>
            Issues Found
          </div>
        </div>
      </div>

      {/* Percentage */}
      <div style={{
        textAlign: 'center',
        marginTop: 16,
        fontSize: 14,
        color: 'var(--text-secondary)',
      }}>
        {progress}% Complete
      </div>
    </div>
  );
}
