import React, { useState, useEffect } from 'react';
import {
  AreaChart, Area, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from 'recharts';
import { useStore, HABITS } from '../store';
import { getCurrentWeek, getTodayStr } from '../dateUtils';

const areaDataMock = [
  { week: 'Săpt. 1', score: 42 },
  { week: 'Săpt. 2', score: 58 },
  { week: 'Săpt. 3', score: 51 },
];

function scoreColor(s) {
  if (s >= 9) return '#34d399';
  if (s >= 7) return '#22d3ee';
  if (s >= 5) return '#fbbf24';
  return '#f43f5e';
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div style={{ background: 'rgba(10,10,20,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: '8px 12px', fontSize: 12 }}>
        <div style={{ color: 'var(--text-secondary)', marginBottom: 4 }}>{label}</div>
        {payload.map((p, i) => (
          <div key={i} style={{ color: p.color, fontWeight: 600 }}>{p.name}: {p.value}{p.name === 'Scor' ? '/10' : '%'}</div>
        ))}
      </div>
    );
  }
  return null;
};

export default function StareMentala() {
  const [mounted, setMounted] = useState(false);
  const { data } = useStore();
  const week = getCurrentWeek();

  useEffect(() => { const t = setTimeout(() => setMounted(true), 200); return () => clearTimeout(t); }, []);

  // Compute current week's data points
  let currentWeekScoreTotal = 0;
  
  const lineData = week.map(d => {
    const mind = data.mindset[d.dateStr] || { energy: 50, focus: 50, motivation: 50 };
    
    // Overall score = average of mentality + habit check %
    let dayDone = 0;
    if (data.checks[d.dateStr]) {
      HABITS.forEach(h => { if (data.checks[d.dateStr][h.id]) dayDone++; });
    }
    const habitPct = (dayDone / HABITS.length) * 100;
    const combinedScore = (mind.energy + mind.focus + mind.motivation + habitPct) / 4;
    
    currentWeekScoreTotal += combinedScore;
    
    return {
      day: d.shortName,
      Stare: mind.energy, 
      Motivație: mind.motivation, 
      Scor: Math.round(combinedScore / 10), // out of 10
    };
  });

  const areaData = [...areaDataMock, { week: 'Curentă', score: Math.round(currentWeekScoreTotal / 7) }];

  const tableData = {
    headers: week.map(d => d.shortName),
    rows: [
      { week: 'Săpt. 1', scores: [7, 8, 6, 9, 9, 7, 7] },
      { week: 'Săpt. 2', scores: [6, 7, 8, 7, 8, 9, 6] },
      { week: 'Săpt. 3', scores: [5, 6, 7, 8, 7, 7, 8] },
      { week: 'Curentă', scores: lineData.map(ld => ld.Scor) },
    ],
  };

  return (
    <div style={{ padding: '24px' }}>
      <div className="glass-card" style={{ padding: '28px', maxWidth: 900, margin: '0 auto' }}>
        <h2 style={{ margin: '0 0 24px', fontSize: 20, fontWeight: 600 }}>Stare Mentală</h2>

        {/* Area Chart */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 10, fontWeight: 500 }}>
             Evoluția Scorului Lunar
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={areaData}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#22d3ee" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#22d3ee" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.04)" strokeDasharray="4 4" />
              <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#6b7280' }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} ticks={[25, 50, 75, 100]}
                tick={{ fontSize: 10, fill: '#4b5563' }} axisLine={false} tickLine={false}
                tickFormatter={v => `${v}%`} />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone" dataKey="score" name="Scor" stroke="#ffffff" strokeWidth={2}
                fill="url(#areaGrad)"
                style={{ filter: 'drop-shadow(0 0 6px rgba(34,211,238,0.4))' }}
                isAnimationActive={mounted}
                animationDuration={1200}
                animationEasing="ease-out"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Weekly grid layout: Line chart + overlay table */}
        <div className="flex-col-on-mobile" style={{ display: 'flex', gap: 20, alignItems: 'stretch' }}>
          {/* Line chart */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 10, fontWeight: 500 }}>
              Tipare Săptămânale
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={lineData}>
                <CartesianGrid stroke="rgba(255,255,255,0.04)" strokeDasharray="4 4" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} hide />
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  iconType="circle" iconSize={8}
                  wrapperStyle={{ fontSize: 11, color: 'var(--text-secondary)', paddingTop: 8 }}
                />
                <Line type="monotone" dataKey="Stare" stroke="#60a5fa" strokeWidth={2} dot={false}
                  isAnimationActive={mounted} animationDuration={1000}
                  style={{ filter: 'drop-shadow(0 0 4px rgba(96,165,250,0.6))' }} />
                <Line type="monotone" dataKey="Motivație" stroke="#22d3ee" strokeWidth={2} dot={false}
                  isAnimationActive={mounted} animationDuration={1000}
                  style={{ filter: 'drop-shadow(0 0 4px rgba(34,211,238,0.6))' }} />
                <Line type="monotone" dataKey="Scor" stroke="#ffffff" strokeWidth={1.5} dot={false}
                  strokeDasharray="4 3"
                  isAnimationActive={mounted} animationDuration={1000} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Score Table */}
          <div className="table-responsive-wrapper" style={{
            background: 'rgba(0,0,0,0.4)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: 12,
            padding: '14px 16px',
            minWidth: 260,
          }}>
            <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginBottom: 10, fontWeight: 500 }}>
              Scoruri Zilnice (0–10)
            </div>

            {/* Headers */}
            <div style={{ display: 'grid', gridTemplateColumns: '58px repeat(7, 28px)', gap: 2, marginBottom: 6 }}>
              <div />
              {tableData.headers.map((h, i) => (
                <div key={i} style={{ textAlign: 'center', fontSize: 9, color: '#6b7280', fontWeight: 600 }}>{h}</div>
              ))}
            </div>

            {/* Rows */}
            {tableData.rows.map((row, ri) => (
              <div key={ri} style={{ display: 'grid', gridTemplateColumns: '58px repeat(7, 28px)', gap: 2, marginBottom: 4 }}>
                <div style={{ fontSize: 9, color: '#6b7280', lineHeight: '22px', whiteSpace: 'nowrap' }}>{row.week}</div>
                {row.scores.map((s, si) => (
                  <div key={si} style={{
                    height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: `${scoreColor(s)}18`,
                    border: `1px solid ${scoreColor(s)}40`,
                    borderRadius: 4,
                    fontSize: 10, fontWeight: 700,
                    color: scoreColor(s),
                    fontVariantNumeric: 'tabular-nums',
                  }}>
                    {s}
                  </div>
                ))}
              </div>
            ))}

            {/* Legend */}
            <div style={{ marginTop: 10, borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 8, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {[['#34d399','9–10'],['#22d3ee','7–8'],['#fbbf24','5–6'],['#f43f5e','<5']].map(([c,l]) => (
                <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 9, color: 'var(--text-secondary)' }}>
                  <div style={{ width: 8, height: 8, borderRadius: 2, background: c }} />
                  {l}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
