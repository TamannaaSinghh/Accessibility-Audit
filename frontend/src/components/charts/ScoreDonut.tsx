'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface ScoreDonutProps {
  score: number;
}

export default function ScoreDonut({ score }: ScoreDonutProps) {
  const data = [
    { name: 'Score', value: score },
    { name: 'Remaining', value: 100 - score },
  ];

  const getScoreColor = (s: number) => {
    if (s >= 90) return '#00c853';
    if (s >= 70) return '#ffc400';
    if (s >= 50) return '#ff9100';
    return '#ff1744';
  };

  const color = getScoreColor(score);

  return (
    <div className="glass-card fade-in" style={{ textAlign: 'center' }}>
      <h3 style={{
        fontSize: 14,
        textTransform: 'uppercase',
        letterSpacing: 1,
        color: 'var(--text-secondary)',
        marginBottom: 16,
      }}>
        Accessibility Score
      </h3>
      <div style={{ position: 'relative', width: '100%', height: 220 }}>
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={70}
              outerRadius={95}
              startAngle={90}
              endAngle={-270}
              dataKey="value"
              stroke="none"
            >
              <Cell fill={color} />
              <Cell fill="rgba(255,255,255,0.05)" />
            </Pie>
            <Tooltip
              contentStyle={{
                background: 'rgba(255,255,255,0.98)',
                border: '1px solid var(--border)',
                borderRadius: 8,
                color: 'var(--text-primary)',
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          textAlign: 'center',
        }}>
          <div style={{
            fontSize: 48,
            fontWeight: 800,
            color,
            lineHeight: 1,
          }}>
            {score}
          </div>
          <div style={{
            fontSize: 14,
            color: 'var(--text-muted)',
            marginTop: 4,
          }}>
            / 100
          </div>
        </div>
      </div>
    </div>
  );
}
