import React, { useState, useEffect, useRef } from 'react';
import {
  XAxis, YAxis, ResponsiveContainer, Tooltip,
  LineChart, Line,
} from 'recharts';
import { useStore, HABITS } from '../store';
import { getCurrentWeek, getTodayStr } from '../dateUtils';
import { logMindsetChange } from '../DiscordLogger';

function ProgressRing({ pct, color, size = 80 }) {
  const [displayPct, setDisplayPct] = useState(0);
  const radius = (size - 10) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (displayPct / 100) * circumference;

  useEffect(() => {
    const timer = setTimeout(() => setDisplayPct(Math.round(pct)), 200);
    return () => clearTimeout(timer);
  }, [pct]);

  return (
    <svg width={size} height={size} style={{ flexShrink: 0 }}>
      <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={8} />
      <circle
        cx={size/2} cy={size/2} r={radius}
        fill="none" stroke={displayPct === 0 ? 'transparent' : color} strokeWidth={8}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        style={{ transition: 'stroke-dashoffset 1s ease-out', transform: 'rotate(-90deg)', transformOrigin: 'center' }}
      />
      <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle"
        fill="white" fontSize={size < 60 ? 9 : 12} fontWeight={700} fontFamily="Inter">
        {displayPct}%
      </text>
    </svg>
  );
}

function DonutChart({ value, total }) {
  const [pct, setPct] = useState(0);
  const size = 130;
  const radius = (size - 16) / 2;
  const circ = 2 * Math.PI * radius;
  
  const actualPct = total > 0 ? Math.round((value / total) * 100) : 0;
  const offset = circ - (pct / 100) * circ;

  useEffect(() => {
    const t = setTimeout(() => setPct(actualPct), 400);
    return () => clearTimeout(t);
  }, [actualPct]);

  return (
    <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width={size} height={size}>
        <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth={12} />
        <circle
          cx={size/2} cy={size/2} r={radius}
          fill="none" stroke={pct === 0 ? 'transparent' : "url(#donutGrad)"} strokeWidth={12}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1.2s ease-out', transform: 'rotate(-90deg)', transformOrigin: 'center' }}
        />
        <defs>
          <linearGradient id="donutGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#34d399" />
          </linearGradient>
        </defs>
      </svg>
      <div style={{ position: 'absolute', textAlign: 'center' }}>
        <div style={{ fontSize: 20, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }} className="glow-cyan">{pct}%</div>
        <div style={{ fontSize: 9, color: 'var(--text-secondary)', marginTop: 2 }}>/ {total} Sarcini</div>
      </div>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div style={{ background: 'rgba(10,10,20,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: '8px 12px', fontSize: 12 }}>
        <div style={{ color: 'var(--text-secondary)', marginBottom: 4 }}>{label}</div>
        {payload.map((p, i) => (
          <div key={i} style={{ color: p.color, fontWeight: 600 }}>{p.name}: {p.value}%</div>
        ))}
      </div>
    );
  }
  return null;
};

// Map % to colors
function getColorForPct(pct) {
  if (pct >= 80) return '#34d399'; // Emerald
  if (pct >= 50) return '#22d3ee'; // Cyan
  if (pct >= 25) return '#fbbf24'; // Amber
  return '#f43f5e'; // Rose
}

export default function Saptamana() {
  const { data, updateMindset } = useStore();
  const week = getCurrentWeek();
  const todayStr = getTodayStr();
  // Debounce refs to avoid flooding Discord on every px of slider drag
  const debounceRef = useRef({});

  const handleMindset = (dateStr, key, value) => {
    updateMindset(dateStr, key, value);
    clearTimeout(debounceRef.current[key]);
    debounceRef.current[key] = setTimeout(() => {
      logMindsetChange(key, value, dateStr, data.user.name);
    }, 600);
  };

  // Combine data
  let totalHabitsThisWeek = 0;
  let doneHabitsThisWeek = 0;

  const barData = week.map((d) => {
    let dayDone = 0;
    if (data.checks[d.dateStr]) {
      HABITS.forEach(h => {
        if (data.checks[d.dateStr][h.id]) dayDone++;
      });
    }
    const pct = Math.round((dayDone / HABITS.length) * 100);
    
    // Only count habits for past up to today
    if (d.dateStr <= todayStr) {
       totalHabitsThisWeek += HABITS.length;
       doneHabitsThisWeek += dayDone;
    }

    return { day: d.shortName, dateStr: d.dateStr, pct, done: dayDone };
  });

  const mindsetData = week.map(d => {
    const sm = data.mindset[d.dateStr] || { energy: 50, focus: 50, motivation: 50 };
    return { day: d.shortName, ...sm };
  });

  return (
    <div style={{ padding: '24px' }}>
      {/* Header Stats Row */}
      <div className="flex-col-on-mobile" style={{ display: 'flex', gap: 20, marginBottom: 24, alignItems: 'stretch' }}>

        {/* Overall Progress Bars */}
        <div className="glass-card hover-lift" style={{ flex: 1, padding: '20px 24px' }}>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16, fontWeight: 500 }}>Progres General</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 80 }}>
            {barData.map((d, i) => (
              <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <div style={{ width: '100%', flex: 1, display: 'flex', alignItems: 'flex-end', borderRadius: 4, overflow: 'hidden', background: 'rgba(255,255,255,0.04)' }}>
                  <div style={{
                    width: '100%',
                    height: `${d.pct}%`,
                    background: `linear-gradient(to top, #22d3ee, #34d399)`,
                    borderRadius: 4,
                    transition: 'height 0.8s ease-out',
                    boxShadow: d.pct > 80 ? '0 0 8px rgba(34,211,238,0.4)' : 'none',
                  }} />
                </div>
                <span style={{ fontSize: 10, color: d.dateStr === todayStr ? 'var(--cyan)' : 'var(--text-secondary)', fontWeight: 600 }}>{d.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Donut */}
        <div className="glass-card hover-lift" style={{ padding: '20px 24px', textAlign: 'center', minWidth: 170 }}>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12, fontWeight: 500 }}>Scor Săptămânal</div>
          <DonutChart value={doneHabitsThisWeek} total={totalHabitsThisWeek} />
        </div>

        {/* Mindset Tracker */}
        <div className="glass-card hover-lift" style={{ flex: 1, padding: '20px 24px' }}>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12, fontWeight: 500 }}>Starea Mentală (Zilele trecute)</div>
          <ResponsiveContainer width="100%" height={90}>
            <LineChart data={mindsetData}>
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#6b7280' }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} hide />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="energy" name="Energie" stroke="#22d3ee" strokeWidth={2} dot={false}
                style={{ filter: 'drop-shadow(0 0 4px rgba(34,211,238,0.7))' }} />
              <Line type="monotone" dataKey="focus" name="Focalizare" stroke="#8b5cf6" strokeWidth={2} dot={false}
                style={{ filter: 'drop-shadow(0 0 4px rgba(139,92,246,0.7))' }} />
              <Line type="monotone" dataKey="motivation" name="Motivație" stroke="#34d399" strokeWidth={2} dot={false}
                style={{ filter: 'drop-shadow(0 0 4px rgba(52,211,153,0.7))' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 7 Day Cards */}
      <div className="table-responsive-wrapper" style={{ paddingBottom: 10 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 12, minWidth: 600 }}>
          {barData.map((card, i) => {
          const mind = data.mindset[card.dateStr] || { energy: 50, focus: 50, motivation: 50 };
          const isToday = card.dateStr === todayStr;
          
          return (
          <div key={card.dateStr} className={`glass-card ${isToday ? 'hover-lift' : ''}`} style={{ 
            padding: '16px 12px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
            border: isToday ? '1px solid var(--cyan)' : '1px solid var(--border)',
            boxShadow: isToday ? '0 0 16px rgba(34,211,238,0.1)' : 'none'
          }}>
            {/* Ring */}
            <ProgressRing pct={card.pct} color={getColorForPct(card.pct)} size={72} />

            {/* Date */}
            <div style={{ fontSize: 10, color: isToday ? 'var(--cyan)' : 'var(--text-secondary)', textAlign: 'center', fontWeight: isToday ? 700 : 400 }}>
              {card.day} {week[i].dateNum}
            </div>

            {/* Mindset Sliders (Only active for today, otherwise view-only) */}
            <div style={{ width: '100%', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 4, fontWeight: 500 }}>Mindset</div>
              {[
                { label: 'Energie', key: 'energy', val: mind.energy, color: '#22d3ee' },
                { label: 'Focus',  key: 'focus', val: mind.focus,  color: '#8b5cf6' },
                { label: 'Motivație',   key: 'motivation', val: mind.motivation,   color: '#34d399' },
              ].map(m => (
                <div key={m.label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#6b7280', marginBottom: 3, fontWeight: 500 }}>
                    <span>{m.label}</span><span>{m.val}%</span>
                  </div>
                  {isToday ? (
                     <input 
                       type="range" min="0" max="100" value={m.val} 
                       onChange={(e) => handleMindset(card.dateStr, m.key, parseInt(e.target.value))}
                       style={{ width: '100%', height: 4, appearance: 'none', background: 'rgba(255,255,255,0.1)', outline: 'none', borderRadius: 2 }}
                       className="mindset-slider"
                     />
                  ) : (
                    <div style={{ height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 2, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${m.val}%`, background: m.color, borderRadius: 2, transition: 'width 0.8s ease-out', boxShadow: `0 0 4px ${m.color}88` }} />
                    </div>
                  )}
                </div>
              ))}
            </div>
            {isToday && (
              <style>{`
                .mindset-slider::-webkit-slider-thumb {
                  appearance: none;
                  width: 10px; height: 10px; border-radius: 50%;
                  background: var(--cyan); cursor: pointer;
                }
              `}</style>
            )}
          </div>
        )})}
        </div>
      </div>
    </div>
  );
}
