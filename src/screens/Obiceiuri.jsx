import React, { useState, useEffect } from 'react';
import { Check, Lock } from 'lucide-react';
import { useStore, HABITS } from '../store';
import { getCurrentWeek, getTodayStr } from '../dateUtils';
import { logHabitToggle } from '../DiscordLogger';

export default function Obiceiuri() {
  const { data, toggleHabit } = useStore();
  const [animated, setAnimated] = useState({});
  
  const week = getCurrentWeek();
  const todayStr = getTodayStr();

  // Progress per day (0-100)
  const dayProgress = week.map((d) => {
    const total = HABITS.length;
    let done = 0;
    if (data.checks[d.dateStr]) {
      HABITS.forEach(h => {
        if (data.checks[d.dateStr][h.id]) done++;
      });
    }
    return Math.round((done / total) * 100);
  });

  const handleToggle = (dateStr, habitId) => {
    // Lock logic: Only allow checking if date is today
    if (dateStr !== todayStr) return;
    
    // Find habit info
    const habit = HABITS.find(h => h.id === habitId);
    const currentlyDone = !!(data.checks[dateStr] && data.checks[dateStr][habitId]);
    const willBeDone = !currentlyDone;

    // Log to Discord BEFORE state update so we log the new state
    logHabitToggle(habit?.label, habit?.icon, willBeDone, dateStr, data.user.name);

    // Animate
    setAnimated(prev => ({ ...prev, [`${habitId}-${dateStr}`]: true }));
    toggleHabit(dateStr, habitId);
    
    // Clean up animation class
    setTimeout(() => {
      setAnimated(prev => ({ ...prev, [`${habitId}-${dateStr}`]: false }));
    }, 300);
  };

  return (
    <div style={{ padding: '24px' }}>
      <div className="glass-card" style={{ padding: '28px', maxWidth: 860, margin: '0 auto' }}>
        <h2 style={{ margin: '0 0 24px', fontSize: 20, fontWeight: 600, letterSpacing: '-0.3px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span>Obiceiurile Mele</span>
          <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 400 }}>
            Doar ziua curentă ({todayStr}) poate fi editată.
          </span>
        </h2>
        <div style={{ display: 'flex', gap: 0 }}>
          {/* Left: habit list */}
          <div style={{ flex: '0 0 220px', paddingRight: 20 }}>
            <div style={{ height: 28, marginBottom: 12 }} /> {/* spacer for day headers */}
            {HABITS.map((h) => (
              <div key={h.id} style={{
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
          <div style={{ flex: 1, overflowX: 'auto', paddingBottom: 10 }}>
            <div style={{ minWidth: 280 }}>
              {/* Day headers */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: 12 }}>
                {week.map(d => (
                  <div key={d.dateStr} style={{
                    textAlign: 'center', display: 'flex', flexDirection: 'column',
                    color: d.dateStr === todayStr ? 'var(--cyan)' : 'var(--text-secondary)',
                  }}>
                    <span style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                      {d.shortName}
                    </span>
                    <span style={{ fontSize: 10 }}>{d.dateNum}</span>
                  </div>
                ))}
              </div>

              {/* Checkbox grid */}
              {HABITS.map((h) => (
                <div key={h.id} style={{
                  display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)',
                  height: 44, alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.04)',
                }}>
                  {week.map((d) => {
                    const key = `${h.id}-${d.dateStr}`;
                    const isChecked = !!(data.checks[d.dateStr] && data.checks[d.dateStr][h.id]);
                    const wasAnimated = animated[key];
                    const isLocked = d.dateStr !== todayStr;
                    const future = d.dateStr > todayStr;

                    return (
                      <div key={d.dateStr} style={{ display: 'flex', justifyContent: 'center', opacity: future ? 0.3 : 1 }}>
                        <div
                          className={`habit-checkbox${isChecked ? ' checked' : ''}`}
                          style={{ cursor: isLocked ? 'not-allowed' : 'pointer' }}
                          onClick={() => handleToggle(d.dateStr, h.id)}
                        >
                          {isChecked && (
                            <Check size={14} color="#0a0a0f" strokeWidth={3} className={wasAnimated ? 'count-anim' : ''} />
                          )}
                          {/* Show a tiny lock if locked and not checked, except future */}
                          {isLocked && !isChecked && !future && (
                            <Lock size={10} color="rgba(255,255,255,0.1)" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}

              {/* Progress row */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginTop: 10 }}>
                {dayProgress.map((pct, di) => {
                  const future = week[di].dateStr > todayStr;
                  return (
                    <div key={di} style={{
                      textAlign: 'center', fontSize: 10,
                      color: future ? '#4b5563' : pct === 0 ? '#4b5563' : pct >= 60 ? 'var(--emerald)' : pct >= 30 ? 'var(--amber)' : '#f87171',
                      fontWeight: 600, fontVariantNumeric: 'tabular-nums',
                    }}>
                      {pct}%
                    </div>
                  );
                })}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginTop: 2 }}>
                {week.map((d) => (
                  <div key={d.dateStr} style={{ textAlign: 'center', fontSize: 9, color: '#374151', marginTop: 0 }}>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div style={{ marginTop: 16, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
          <span style={{ fontSize: 11, color: '#4b5563', fontWeight: 500, marginRight: 10 }}>Progres</span>
          {[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map(p => (
            <span key={p} style={{ fontSize: 10, color: '#4b5563', fontVariantNumeric: 'tabular-nums' }}>{p}%</span>
          ))}
        </div>
      </div>
    </div>
  );
}
