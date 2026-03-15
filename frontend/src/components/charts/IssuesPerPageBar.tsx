'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface IssuesPerPageBarProps {
  data: { url: string; path: string; issuesCount: number; score: number }[];
}

export default function IssuesPerPageBar({ data }: IssuesPerPageBarProps) {
  // Take top 10 pages by issue count
  const chartData = data
    .sort((a, b) => b.issuesCount - a.issuesCount)
    .slice(0, 10)
    .map((d) => ({
      name: d.path.length > 25 ? d.path.substring(0, 25) + '...' : d.path,
      issues: d.issuesCount,
      fullPath: d.path,
    }));

  const getBarColor = (count: number) => {
    if (count >= 20) return '#ff1744';
    if (count >= 10) return '#ff9100';
    if (count >= 5) return '#ffc400';
    return '#00c853';
  };

  return (
    <div className="glass-card fade-in">
      <h3 style={{
        fontSize: 14,
        textTransform: 'uppercase',
        letterSpacing: 1,
        color: 'var(--text-secondary)',
        marginBottom: 16,
      }}>
        Issues Per Page
      </h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData} layout="vertical" margin={{ left: 20, right: 20, top: 5, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(79, 117, 162, 0.18)" />
          <XAxis type="number" stroke="var(--text-muted)" fontSize={12} />
          <YAxis
            type="category"
            dataKey="name"
            width={120}
            stroke="var(--text-muted)"
            fontSize={11}
          />
          <Tooltip
            contentStyle={{
              background: 'rgba(255,255,255,0.98)',
              border: '1px solid var(--border)',
              borderRadius: 8,
              color: 'var(--text-primary)',
            }}
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            formatter={(value: any) => [`${value} issues`, 'Count']}
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            labelFormatter={(label: any) => `Page: ${label}`}
          />
          <Bar dataKey="issues" radius={[0, 6, 6, 0]}>
            {chartData.map((entry, index) => (
              <Cell key={index} fill={getBarColor(entry.issues)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
