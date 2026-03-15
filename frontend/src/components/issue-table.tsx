'use client';

import { useState } from 'react';
import type { IssueResult } from '@/services/api-client';

interface IssueTableProps {
  issues: IssueResult[];
}

export default function IssueTable({ issues }: IssueTableProps) {
  const [filter, setFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);

  const filteredIssues = issues.filter((issue) => {
    const matchesFilter = filter === 'all' || issue.impact === filter;
    const matchesSearch =
      search === '' ||
      issue.ruleId.toLowerCase().includes(search.toLowerCase()) ||
      issue.description.toLowerCase().includes(search.toLowerCase()) ||
      issue.pageUrl.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="glass-card fade-in">
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
        flexWrap: 'wrap',
        gap: 12,
      }}>
        <h3 style={{
          fontSize: 14,
          textTransform: 'uppercase',
          letterSpacing: 1,
          color: 'var(--text-secondary)',
        }}>
          Developer Issue Explorer ({filteredIssues.length})
        </h3>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {['all', 'critical', 'serious', 'moderate', 'minor'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: '6px 14px',
                borderRadius: 8,
                border: `1px solid ${filter === f ? 'var(--primary)' : 'var(--border)'}`,
                background: filter === f ? 'rgba(40, 119, 200, 0.12)' : 'rgba(255,255,255,0.6)',
                color: filter === f ? 'var(--primary-dark)' : 'var(--text-secondary)',
                fontSize: 12,
                fontWeight: 500,
                cursor: 'pointer',
                textTransform: 'capitalize',
                transition: 'all 0.2s ease',
              }}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Search */}
      <div style={{ marginBottom: 16 }}>
        <input
          type="text"
          placeholder="Search issues by rule, description, or page..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            width: '100%',
            padding: '10px 16px',
            borderRadius: 8,
            border: '1px solid var(--border)',
            background: 'rgba(255,255,255,0.85)',
            color: 'var(--text-primary)',
            fontSize: 14,
            fontFamily: 'inherit',
            outline: 'none',
          }}
        />
      </div>

      {/* Table */}
      <div style={{ overflowX: 'auto' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Page</th>
              <th>Rule</th>
              <th>Impact</th>
              <th>WCAG</th>
              <th>Description</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {filteredIssues.slice(0, 50).map((issue) => {
              const isExpanded = expanded === issue._id;
              let pagePath = issue.pageUrl;
              try { pagePath = new URL(issue.pageUrl).pathname; } catch {}
              
              return (
                <tr key={issue._id} style={{ cursor: 'pointer' }} onClick={() => setExpanded(isExpanded ? null : issue._id)}>
                  <td style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--primary-light)' }}>
                    {pagePath}
                  </td>
                  <td>
                    <code style={{
                      background: 'rgba(40, 119, 200, 0.1)',
                      padding: '2px 8px',
                      borderRadius: 4,
                      fontSize: 12,
                      color: 'var(--accent)',
                    }}>
                      {issue.ruleId}
                    </code>
                  </td>
                  <td>
                    <span className={`impact-badge impact-${issue.impact}`}>
                      {issue.impact}
                    </span>
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    {issue.wcag.join(', ')}
                  </td>
                  <td style={{ fontSize: 13, maxWidth: 300 }}>
                    {issue.description}
                    {isExpanded && (
                      <div style={{
                        marginTop: 12,
                        padding: 12,
                        background: 'rgba(239, 244, 250, 0.75)',
                        borderRadius: 8,
                        fontSize: 12,
                      }}>
                        <div style={{ marginBottom: 8 }}>
                          <strong style={{ color: 'var(--text-secondary)' }}>Selector:</strong>
                          <code style={{ display: 'block', marginTop: 4, color: 'var(--accent-light)', wordBreak: 'break-all' }}>
                            {issue.selector}
                          </code>
                        </div>
                        <div style={{ marginBottom: 8 }}>
                          <strong style={{ color: 'var(--critical)' }}>Problematic Code:</strong>
                          <pre style={{
                            marginTop: 4,
                            padding: 8,
                            background: 'rgba(217, 37, 74, 0.07)',
                            borderRadius: 4,
                            overflowX: 'auto',
                            color: 'var(--text-secondary)',
                          }}>
                            {issue.htmlSnippet}
                          </pre>
                        </div>
                        {issue.helpUrl && (
                          <a
                            href={issue.helpUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: 'var(--primary-light)', textDecoration: 'underline' }}
                            onClick={(e) => e.stopPropagation()}
                          >
                            Learn how to fix →
                          </a>
                        )}
                      </div>
                    )}
                  </td>
                  <td style={{ fontSize: 18 }}>
                    {isExpanded ? '▲' : '▼'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {filteredIssues.length > 50 && (
        <p style={{ textAlign: 'center', marginTop: 16, color: 'var(--text-muted)', fontSize: 13 }}>
          Showing 50 of {filteredIssues.length} issues. Download the full report for all issues.
        </p>
      )}
    </div>
  );
}
