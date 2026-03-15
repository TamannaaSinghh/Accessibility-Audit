'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface WcagComplianceBarProps {
  data: { tag: string; count: number }[];
}

export default function WcagComplianceBar({ data }: WcagComplianceBarProps) {
  const chartData = data.slice(0, 10).map((d) => ({
    name: d.tag.toUpperCase().replace('WCAG', 'WCAG '),
    violations: d.count,
  }));

  return (
    <div className="glass-card fade-in">
      <h3 style={{
        fontSize: 14,
        textTransform: 'uppercase',
        letterSpacing: 1,
        color: 'var(--text-secondary)',
        marginBottom: 16,
      }}>
        WCAG Compliance
      </h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData} margin={{ left: 10, right: 20, top: 5, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(79, 117, 162, 0.18)" />
          <XAxis
            dataKey="name"
            stroke="var(--text-muted)"
            fontSize={11}
            angle={-30}
            textAnchor="end"
            height={60}
          />
          <YAxis stroke="var(--text-muted)" fontSize={12} />
          <Tooltip
            contentStyle={{
              background: 'rgba(255,255,255,0.98)',
              border: '1px solid var(--border)',
              borderRadius: 8,
              color: 'var(--text-primary)',
            }}
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            formatter={(value: any) => [`${value} violations`, 'Count']}
          />
          <Bar
            dataKey="violations"
            fill="var(--primary)"
            radius={[6, 6, 0, 0]}
            background={{ fill: 'rgba(79, 117, 162, 0.08)' }}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
