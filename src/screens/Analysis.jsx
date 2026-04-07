import React, { useEffect, useState } from 'react';

const ROWS = [
  { icon: '🟫', label: 'Early start',       pct: 3.00,  grade: 'low' },
  { icon: '🏋️', label: 'Gym or movement',   pct: 19.35, grade: 'low-mid' },
  { icon: '🧠', label: 'Learn something',   pct: 12.90, grade: 'mid' },
  { icon: '📝', label: 'Plan top 3',         pct: 25.81, grade: 'mid' },
  { icon: '📊', label: 'Track money',        pct: 26.13, grade: 'mid-high' },
  { icon: '🎧', label: 'Deep work',          pct: 19.35, grade: 'mid' },
  { icon: '🚫', label: 'Alcohol free',       pct: 12.90, grade: 'mid' },
  { icon: '📵', label: 'No socials AM',      pct: 25.81, grade: 'mid' },
  { icon: '✍️', label: 'Journal',            pct: 35.48, grade: 'high' },
  { icon: '❄️', label: 'Cold shower',        pct: 9.68,  grade: 'low' },
];

function getGradient(grade) {
  switch (grade) {
    case 'low':     return 'linear-gradient(to right, #f43f5e, #f43f5e)';
    case 'low-mid': return 'linear-gradient(to right, #f43f5e, #fbbf24)';
    case 'mid':     return 'linear-gradient(to right, #fbbf24, #fbbf24)';
    case 'mid-high':return 'linear-gradient(to right, #fbbf24, #34d399)';
    case 'high':    return 'linear-gradient(to right, #34d399, #22d3ee)';
    default:        return '#fbbf24';
  }
}

function glowColor(grade) {
  if (grade === 'low') return 'rgba(244,63,94,0.4)';
  if (grade === 'high') return 'rgba(52,211,153,0.4)';
  return 'rgba(251,191,36,0.4)';
}

export default function Analysis() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 100);
    return () => clearTimeout(t);
  }, []);

  return (
    <div style={{ padding: '24px' }}>
      <div className="glass-card" style={{ padding: '32px 36px', maxWidth: 760, margin: '0 auto' }}>
        <h2 style={{ margin: '0 0 28px', fontSize: 22, fontWeight: 600, textAlign: 'center', letterSpacing: '-0.5px' }}>
          Analysis
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {ROWS.map((row, i) => (
            <div key={i} style={{
              display: 'grid',
              gridTemplateColumns: '28px 170px 1fr 60px',
              alignItems: 'center',
              gap: 14,
              padding: '4px 0',
              borderBottom: '1px solid rgba(255,255,255,0.04)',
            }}>
              {/* Icon */}
              <span style={{ fontSize: 18, textAlign: 'center' }}>{row.icon}</span>

              {/* Label */}
              <span style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500, whiteSpace: 'nowrap' }}>
                {row.label}
              </span>

              {/* Bar */}
              <div style={{
                height: 6,
                background: 'rgba(255,255,255,0.06)',
                borderRadius: 99,
                overflow: 'hidden',
              }}>
                <div style={{
                  height: '100%',
                  width: mounted ? `${row.pct}%` : '0%',
                  background: getGradient(row.grade),
                  borderRadius: 99,
                  transition: `width ${0.6 + i * 0.06}s ease-out`,
                  boxShadow: `0 0 6px ${glowColor(row.grade)}`,
                }} />
              </div>

              {/* Percentage */}
              <span style={{
                fontSize: 12,
                fontWeight: 600,
                textAlign: 'right',
                fontVariantNumeric: 'tabular-nums',
                color: row.grade === 'low' ? '#f43f5e'
                    : row.grade === 'high' ? '#34d399'
                    : '#fbbf24',
              }}>
                {row.pct.toFixed(2)}%
              </span>
            </div>
          ))}
        </div>

        {/* Summary footer */}
        <div style={{
          marginTop: 28,
          display: 'flex', gap: 24, justifyContent: 'center',
          paddingTop: 20, borderTop: '1px solid var(--border)',
        }}>
          {[
            { label: 'Best Habit',    value: 'Journal',     color: '#34d399' },
            { label: 'Needs Work',    value: 'Early Start', color: '#f43f5e' },
            { label: 'Days Tracked',  value: '31',          color: '#22d3ee' },
          ].map(s => (
            <div key={s.label} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 16, fontWeight: 700, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
