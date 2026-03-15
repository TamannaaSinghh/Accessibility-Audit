'use client';

import { getJsonReportUrl, getPdfReportUrl } from '@/services/api-client';

interface DownloadButtonsProps {
  scanId: string;
}

export default function DownloadButtons({ scanId }: DownloadButtonsProps) {
  return (
    <div className="glass-card fade-in" style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: 16,
    }}>
      <div>
        <h3 style={{
          fontSize: 14,
          textTransform: 'uppercase',
          letterSpacing: 1,
          color: 'var(--text-secondary)',
          marginBottom: 4,
        }}>
          Export Reports
        </h3>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
          Download complete accessibility output bundle
        </p>
      </div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <a
          href={getPdfReportUrl(scanId)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary"
          style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8 }}
        >
          <span>📄 Download PDF</span>
        </a>
        <a
          href={getJsonReportUrl(scanId)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary"
          style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8 }}
        >
          📊 Download JSON
        </a>
      </div>
    </div>
  );
}
