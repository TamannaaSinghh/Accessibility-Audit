/**
 * API Client
 * Wrapper for all backend API calls.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export interface ScanStatus {
  scanId: string;
  url: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  pagesDiscovered: number;
  pagesScanned: number;
  issuesFound: number;
  score: number;
  createdAt: string;
  completedAt: string | null;
}

export interface PageResult {
  _id: string;
  scanId: string;
  url: string;
  score: number;
  issuesCount: number;
  screenshotPath: string;
}

export interface IssueResult {
  _id: string;
  scanId: string;
  pageId: string;
  pageUrl: string;
  ruleId: string;
  impact: 'critical' | 'serious' | 'moderate' | 'minor';
  description: string;
  help: string;
  helpUrl: string;
  wcag: string[];
  selector: string;
  htmlSnippet: string;
}

export interface ScanResults {
  scan: ScanStatus;
  pages: PageResult[];
  issues: IssueResult[];
  analytics: {
    severityDistribution: {
      critical: number;
      serious: number;
      moderate: number;
      minor: number;
    };
    wcagCompliance: { tag: string; count: number }[];
    issuesPerPage: { url: string; path: string; issuesCount: number; score: number }[];
  };
}

export async function startScan(url: string): Promise<{ scanId: string }> {
  const res = await fetch(`${API_BASE}/scan`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url }),
  });
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.error || 'Failed to start scan');
  }
  return res.json();
}

export async function getScanStatus(scanId: string): Promise<ScanStatus> {
  const res = await fetch(`${API_BASE}/results/status/${scanId}`);
  if (!res.ok) throw new Error('Failed to get scan status');
  return res.json();
}

export async function getScanResults(scanId: string): Promise<ScanResults> {
  const res = await fetch(`${API_BASE}/results/${scanId}`);
  if (!res.ok) throw new Error('Failed to get scan results');
  return res.json();
}

export function getJsonReportUrl(scanId: string): string {
  return `${API_BASE}/report/json/${scanId}`;
}

export function getPdfReportUrl(scanId: string): string {
  return `${API_BASE}/report/pdf/${scanId}`;
}
