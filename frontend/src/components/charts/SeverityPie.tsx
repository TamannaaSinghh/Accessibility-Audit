'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

interface SeverityPieProps {
  data: {
    critical: number;
    serious: number;
    moderate: number;
    minor: number;
  };
}

const COLORS: Record<string, string> = {
  Critical: '#ff1744',
  Serious: '#ff9100',
  Moderate: '#ffc400',
  Minor: '#00c853',
};

export default function SeverityPie({ data }: SeverityPieProps) {
  const chartData = [
    { name: 'Critical', value: data.critical },
    { name: 'Serious', value: data.serious },
    { name: 'Moderate', value: data.moderate },
    { name: 'Minor', value: data.minor },
  ].filter((d) => d.value > 0);

  if (chartData.length === 0) {
    return (
      <div className="glass-card fade-in" style={{ textAlign: 'center', padding: 40 }}>
        <h3 style={{ fontSize: 14, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--text-secondary)', marginBottom: 16 }}>
          Issue Severity Distribution
        </h3>
        <p style={{ color: 'var(--text-muted)' }}>No issues found! 🎉</p>
      </div>
    );
  }

  return (
    <div className="glass-card fade-in">
      <h3 style={{
        fontSize: 14,
        textTransform: 'uppercase',
        letterSpacing: 1,
        color: 'var(--text-secondary)',
        marginBottom: 16,
      }}>
        Issue Severity Distribution
      </h3>
      <ResponsiveContainer width="100%" height={250}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            outerRadius={85}
            dataKey="value"
            label={({ name, percent }) =>
              `${name} ${((percent ?? 0) * 100).toFixed(0)}%`
            }
            labelLine={false}
          >
            {chartData.map((entry) => (
              <Cell
                key={entry.name}
                fill={COLORS[entry.name]}
                stroke="none"
              />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              background: 'rgba(255,255,255,0.98)',
              border: '1px solid var(--border)',
              borderRadius: 8,
              color: 'var(--text-primary)',
            }}
          />
          <Legend
            wrapperStyle={{ fontSize: 12, color: 'var(--text-secondary)' }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
