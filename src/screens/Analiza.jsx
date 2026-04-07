import React, { useEffect, useState } from 'react';
import { useStore, HABITS } from '../store';

function getGradient(pct) {
  if (pct < 30) return 'linear-gradient(to right, #f43f5e, #f43f5e)';
  if (pct < 50) return 'linear-gradient(to right, #f43f5e, #fbbf24)';
  if (pct < 70) return 'linear-gradient(to right, #fbbf24, #fbbf24)';
  if (pct < 85) return 'linear-gradient(to right, #fbbf24, #34d399)';
  return 'linear-gradient(to right, #34d399, #22d3ee)';
}

function glowColor(pct) {
  if (pct < 30) return 'rgba(244,63,94,0.4)';
  if (pct > 80) return 'rgba(52,211,153,0.4)';
  return 'rgba(251,191,36,0.4)';
}

export default function Analiza() {
  const [mounted, setMounted] = useState(false);
  const { data } = useStore();
  
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 100);
    return () => clearTimeout(t);
  }, []);

  // Calculate global stats across all stored days
  const allDates = Object.keys(data.checks);
  const totalDaysTracked = allDates.length || 1; // prevent div by zero

  const rowStats = HABITS.map(h => {
    let checksForHabit = 0;
    allDates.forEach(date => {
      if (data.checks[date][h.id]) checksForHabit++;
    });
    const pct = (checksForHabit / totalDaysTracked) * 100;
    return { ...h, pct };
  });

  // Find best and worst
  let bestHabit = rowStats[0];
  let worstHabit = rowStats[0];
  rowStats.forEach(rs => {
    if (rs.pct > bestHabit.pct) bestHabit = rs;
    if (rs.pct < worstHabit.pct) worstHabit = rs;
  });

  return (
    <div style={{ padding: '24px' }}>
      <div className="glass-card" style={{ padding: '32px 36px', maxWidth: 760, margin: '0 auto' }}>
        <h2 style={{ margin: '0 0 28px', fontSize: 22, fontWeight: 600, textAlign: 'center', letterSpacing: '-0.5px' }}>
          Analiză Performanță
        </h2>

        <div className="table-responsive-wrapper" style={{ display: 'flex', flexDirection: 'column', gap: 18, paddingBottom: 10 }}>
          <div style={{ minWidth: 280 }}>
            {rowStats.map((row, i) => (
              <div key={row.id} style={{
                display: 'grid',
                gridTemplateColumns: '28px minmax(80px, 150px) 1fr 50px',
                alignItems: 'center',
                gap: 10,
                padding: '4px 0',
                borderBottom: '1px solid rgba(255,255,255,0.04)',
              }}>
                {/* Icon */}
                <span style={{ fontSize: 18, textAlign: 'center' }}>{row.icon}</span>

                {/* Label */}
                <span style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500, whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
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
                    background: getGradient(row.pct),
                    borderRadius: 99,
                    transition: `width ${0.6 + i * 0.06}s ease-out`,
                    boxShadow: `0 0 6px ${glowColor(row.pct)}`,
                  }} />
                </div>

                {/* Percentage */}
                <span style={{
                  fontSize: 12,
                  fontWeight: 600,
                  textAlign: 'right',
                  fontVariantNumeric: 'tabular-nums',
                  color: row.pct < 30 ? '#f43f5e' : row.pct > 80 ? '#34d399' : '#fbbf24',
                }}>
                  {row.pct.toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Summary footer */}
        <div style={{
          marginTop: 28,
          display: 'flex', gap: 20, justifyContent: 'center', flexWrap: 'wrap',
          paddingTop: 20, borderTop: '1px solid var(--border)',
        }}>
          {[
            { label: 'Cel mai bun',  value: bestHabit.pct > 0 ? bestHabit.label : '-', color: '#34d399' },
            { label: 'De Îmbunătățit', value: worstHabit.pct < 100 ? worstHabit.label : '-', color: '#f43f5e' },
            { label: 'Zile Urmărite', value: allDates.length, color: '#22d3ee' },
          ].map(s => (
            <div key={s.label} style={{ textAlign: 'center', minWidth: 100, flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: s.color, whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{s.value}</div>
              <div style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
