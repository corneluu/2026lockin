import React, { useState, useEffect, useRef } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, Cell,
  LineChart, Line, CartesianGrid, Legend,
} from 'recharts';

const DAYS_FULL = ['Su','Mo','Tu','We','Th','Fr','Sa'];

const barData = [
  { day: 'Su', pct: 57 },
  { day: 'Mo', pct: 71 },
  { day: 'Tu', pct: 43 },
  { day: 'We', pct: 86 },
  { day: 'Th', pct: 100 },
  { day: 'Fr', pct: 64 },
  { day: 'Sa', pct: 29 },
];

const mindsetData = [
  { day: 'Su', Energy: 55, Focus: 40, Motivation: 60 },
  { day: 'Mo', Energy: 70, Focus: 65, Motivation: 75 },
  { day: 'Tu', Energy: 45, Focus: 50, Motivation: 48 },
  { day: 'We', Energy: 80, Focus: 78, Motivation: 82 },
  { day: 'Th', Energy: 90, Focus: 88, Motivation: 92 },
  { day: 'Fr', Energy: 72, Focus: 68, Motivation: 70 },
  { day: 'Sa', Energy: 50, Focus: 45, Motivation: 55 },
];

const DAY_CARDS = [
  { day: 'Su', date: '09.02.2026', pct: 57,  color: '#8b5cf6', tasks: ['Deep work session','Morning routine','Project milestone','Review goals'],       energy:55, focus:40, mood:60 },
  { day: 'Mo', date: '10.02.2026', pct: 71,  color: '#3b82f6', tasks: ['Deep work session','Morning routine','Project milestone','Budget check'],        energy:70, focus:65, mood:75 },
  { day: 'Tu', date: '11.02.2026', pct: 43,  color: '#22d3ee', tasks: ['Deep work session','Morning routine','Cold shower','No alcohol'],                energy:45, focus:50, mood:48 },
  { day: 'We', date: '12.02.2026', pct: 86,  color: '#34d399', tasks: ['Deep work session','Morning routine','Project milestone','Goal journal'],        energy:80, focus:78, mood:82 },
  { day: 'Th', date: '13.02.2026', pct: 100, color: '#fbbf24', tasks: ['Deep work session','Morning routine','Project milestone','Cold shower'],         energy:90, focus:88, mood:92 },
  { day: 'Fr', date: '14.02.2026', pct: 64,  color: '#f97316', tasks: ['Deep work session','Morning routine','Budget check','No socials AM'],            energy:72, focus:68, mood:70 },
  { day: 'Sa', date: '15.02.2026', pct: 29,  color: '#f43f5e', tasks: ['Morning routine','Cold shower','Goal journal','Gym'],                            energy:50, focus:45, mood:55 },
];

function ProgressRing({ pct, color, size = 80 }) {
  const [displayPct, setDisplayPct] = useState(0);
  const radius = (size - 10) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (displayPct / 100) * circumference;

  useEffect(() => {
    const timer = setTimeout(() => setDisplayPct(pct), 200);
    return () => clearTimeout(timer);
  }, [pct]);

  return (
    <svg width={size} height={size} style={{ flexShrink: 0 }}>
      <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={8} />
      <circle
        cx={size/2} cy={size/2} r={radius}
        fill="none" stroke={color} strokeWidth={8}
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

function DonutChart() {
  const [pct, setPct] = useState(0);
  const size = 130;
  const radius = (size - 16) / 2;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (pct / 100) * circ;

  useEffect(() => {
    const t = setTimeout(() => setPct(45), 400);
    return () => clearTimeout(t);
  }, []);

  return (
    <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width={size} height={size}>
        <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth={12} />
        <circle
          cx={size/2} cy={size/2} r={radius}
          fill="none" stroke="url(#donutGrad)" strokeWidth={12}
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
        <div style={{ fontSize: 9, color: 'var(--text-secondary)', marginTop: 2 }}>/ 42 Completed</div>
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

export default function WeekTracker() {
  return (
    <div style={{ padding: '24px' }}>

      {/* Header Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 20, marginBottom: 24, alignItems: 'center' }}>

        {/* Overall Progress Bars */}
        <div className="glass-card hover-lift" style={{ padding: '20px 24px' }}>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16, fontWeight: 500 }}>Overall Progress</div>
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
                <span style={{ fontSize: 10, color: 'var(--text-secondary)', fontWeight: 500 }}>{d.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Donut */}
        <div className="glass-card hover-lift" style={{ padding: '20px 24px', textAlign: 'center', minWidth: 170 }}>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12, fontWeight: 500 }}>Weekly Score</div>
          <DonutChart />
        </div>

        {/* Mindset Tracker */}
        <div className="glass-card hover-lift" style={{ padding: '20px 24px' }}>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12, fontWeight: 500 }}>Mindset Tracker</div>
          <ResponsiveContainer width="100%" height={90}>
            <LineChart data={mindsetData}>
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#6b7280' }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} hide />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="Energy" stroke="#22d3ee" strokeWidth={2} dot={false}
                style={{ filter: 'drop-shadow(0 0 4px rgba(34,211,238,0.7))' }} />
              <Line type="monotone" dataKey="Focus" stroke="#8b5cf6" strokeWidth={2} dot={false}
                style={{ filter: 'drop-shadow(0 0 4px rgba(139,92,246,0.7))' }} />
              <Line type="monotone" dataKey="Motivation" stroke="#34d399" strokeWidth={2} dot={false}
                style={{ filter: 'drop-shadow(0 0 4px rgba(52,211,153,0.7))' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 7 Day Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 12 }}>
        {DAY_CARDS.map((card, i) => (
          <div key={i} className="glass-card hover-lift" style={{ padding: '16px 12px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            {/* Ring */}
            <ProgressRing pct={card.pct} color={card.color} size={72} />

            {/* Date */}
            <div style={{ fontSize: 9, color: 'var(--text-secondary)', textAlign: 'center' }}>{card.date}</div>

            {/* Label */}
            <div style={{ fontSize: 11, fontWeight: 700, color: '#fff', width: '100%', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: 6 }}>
              Tasks
            </div>

            {/* Task list */}
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 4 }}>
              {card.tasks.map((t, ti) => (
                <div key={ti} style={{ display: 'flex', alignItems: 'flex-start', gap: 5, fontSize: 9.5, color: 'var(--text-secondary)' }}>
                  <span style={{ color: 'rgba(255,255,255,0.2)', flexShrink: 0, marginTop: 1 }}>☐</span>
                  <span>{t}</span>
                </div>
              ))}
            </div>

            {/* Mindset bars */}
            <div style={{ width: '100%', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div style={{ fontSize: 9, color: 'var(--text-secondary)', marginBottom: 2 }}>Mindset</div>
              {[
                { label: 'Energy', val: card.energy, color: '#22d3ee' },
                { label: 'Focus',  val: card.focus,  color: '#8b5cf6' },
                { label: 'Mood',   val: card.mood,   color: '#34d399' },
              ].map(m => (
                <div key={m.label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 8, color: '#6b7280', marginBottom: 2 }}>
                    <span>{m.label}</span><span>{m.val}%</span>
                  </div>
                  <div style={{ height: 3, background: 'rgba(255,255,255,0.06)', borderRadius: 2, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${m.val}%`, background: m.color, borderRadius: 2, transition: 'width 0.8s ease-out', boxShadow: `0 0 4px ${m.color}88` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
