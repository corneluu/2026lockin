import React, { useState, useEffect } from 'react';
import { Check } from 'lucide-react';

const DAYS = ['Th','Fr','Sa','Su','Mo','Tu','We'];
const HABITS = [
  { icon: '⏰', label: 'Wake up at 05:00' },
  { icon: '💪', label: 'Gym' },
  { icon: '💦', label: 'Stop Watching Porn' },
  { icon: '📝', label: 'Day Planning' },
  { icon: '💰', label: 'Budget Tracking' },
  { icon: '🎯', label: 'Project Work' },
  { icon: '🍾', label: 'No Alcohol' },
  { icon: '🌿', label: 'Social Media Detox' },
  { icon: '📔', label: 'Goal Journaling' },
  { icon: '🚿', label: 'Cold Shower' },
];

function initChecked() {
  // Pre-fill Thursday column with some checks for demo
  const grid = {};
  HABITS.forEach((_, hi) => {
    DAYS.forEach((_, di) => {
      grid[`${hi}-${di}`] = di === 0 && hi < 6;
    });
  });
  return grid;
}

export default function MyHabits() {
  const [checked, setChecked] = useState(initChecked);
  const [animated, setAnimated] = useState({});

  useEffect(() => {
    // Stagger animate Thursday checks on mount
    let delays = [];
    HABITS.forEach((_, hi) => {
      if (hi < 6) {
        delays.push(setTimeout(() => {
          setAnimated(prev => ({ ...prev, [`${hi}-0`]: true }));
        }, hi * 120));
      }
    });
    return () => delays.forEach(clearTimeout);
  }, []);

  const toggle = (hi, di) => {
    const key = `${hi}-${di}`;
    setChecked(prev => ({ ...prev, [key]: !prev[key] }));
  };

  // Progress per day
  const dayProgress = DAYS.map((_, di) => {
    const total = HABITS.length;
    const done = HABITS.filter((_, hi) => checked[`${hi}-${di}`]).length;
    return Math.round((done / total) * 100);
  });

  return (
    <div style={{ padding: '24px' }}>
      <div className="glass-card" style={{ padding: '28px', maxWidth: 860, margin: '0 auto' }}>
        <h2 style={{ margin: '0 0 24px', fontSize: 20, fontWeight: 600, letterSpacing: '-0.3px' }}>
          My Habits
        </h2>
        <div style={{ display: 'flex', gap: 0 }}>
          {/* Left: habit list */}
          <div style={{ flex: '0 0 220px', paddingRight: 20 }}>
            <div style={{ height: 28, marginBottom: 12 }} /> {/* spacer for day headers */}
            {HABITS.map((h, hi) => (
              <div key={hi} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                height: 44, borderBottom: '1px solid rgba(255,255,255,0.04)',
              }}>
                <span style={{ fontSize: 18 }}>{h.icon}</span>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}>{h.label}</span>
              </div>
            ))}
            <div style={{ height: 32, marginTop: 8 }} />
          </div>

          {/* Right: grid */}
          <div style={{ flex: 1, overflowX: 'auto' }}>
            {/* Day headers */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: 12 }}>
              {DAYS.map(d => (
                <div key={d} style={{
                  textAlign: 'center', fontSize: 11, fontWeight: 600,
                  color: 'var(--cyan)', textTransform: 'uppercase', letterSpacing: '0.08em',
                }}>
                  {d}
                </div>
              ))}
            </div>

            {/* Checkbox grid */}
            {HABITS.map((_, hi) => (
              <div key={hi} style={{
                display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)',
                height: 44, alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.04)',
              }}>
                {DAYS.map((_, di) => {
                  const key = `${hi}-${di}`;
                  const isChecked = checked[key];
                  const wasAnimated = animated[key];
                  return (
                    <div key={di} style={{ display: 'flex', justifyContent: 'center' }}>
                      <div
                        className={`habit-checkbox${isChecked ? ' checked' : ''}`}
                        style={isChecked && wasAnimated ? { animationDuration: '0.3s' } : {}}
                        onClick={() => toggle(hi, di)}
                      >
                        {isChecked && (
                          <Check size={14} color="#0a0a0f" strokeWidth={3} />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}

            {/* Progress row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginTop: 10 }}>
              {dayProgress.map((pct, di) => (
                <div key={di} style={{
                  textAlign: 'center', fontSize: 10,
                  color: pct === 0 ? '#4b5563' : pct >= 60 ? 'var(--emerald)' : pct >= 30 ? 'var(--amber)' : '#f87171',
                  fontWeight: 600, fontVariantNumeric: 'tabular-nums',
                }}>
                  {pct}%
                </div>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginTop: 2 }}>
              {DAYS.map((_, di) => (
                <div key={di} style={{ textAlign: 'center', fontSize: 9, color: '#374151', marginTop: 0 }}>
                  {/* progress label */}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Legend */}
        <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 20, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
          <span style={{ fontSize: 11, color: '#4b5563', fontWeight: 500 }}>Progress</span>
          {[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map(p => (
            <span key={p} style={{ fontSize: 10, color: '#4b5563', fontVariantNumeric: 'tabular-nums' }}>{p}%</span>
          ))}
        </div>
      </div>
    </div>
  );
}
