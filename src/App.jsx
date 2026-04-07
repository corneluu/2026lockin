import React, { useState, useEffect } from 'react';
import './index.css';
import Obiceiuri from './screens/Obiceiuri';
import Saptamana from './screens/Saptamana';
import Analiza from './screens/Analiza';
import StareMentala from './screens/StareMentala';
import Cont from './screens/Cont';
import { getTodayFullRO } from './dateUtils';
import { ExternalLink, User, CloudUpload } from 'lucide-react';
import { useStore } from './store';
import { runCatchupSync, forceFullSync } from './SyncEngine';
import {
  logAppOpen, logTabChange,
  logManualSave, logManualSaveComplete,
  logBudgetLinkClick,
} from './DiscordLogger';

const NAV_TABS = ['Obiceiuri', 'Săptămână', 'Analiză', 'Stare Mentală', 'Cont'];

function AmbientBG() {
  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: '-20%', left: '-10%', width: '50%', height: '50%', background: 'radial-gradient(circle, rgba(34,211,238,0.06) 0%, transparent 60%)', filter: 'blur(80px)' }} />
      <div style={{ position: 'absolute', bottom: '-20%', right: '-10%', width: '50%', height: '50%', background: 'radial-gradient(circle, rgba(139,92,246,0.06) 0%, transparent 60%)', filter: 'blur(80px)' }} />
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState('Obiceiuri');
  const [todayStr, setTodayStr] = useState('');
  const [syncing, setSyncing] = useState(false);
  
  const store = useStore();

  const handleManualSync = async () => {
    if (syncing || !store.data.user.webhookUrl) return;
    setSyncing(true);
    logManualSave(store.data.user.name, store.data.user.budgetUrl);
    const ok = await forceFullSync(store.data);
    logManualSaveComplete(store.data.user.name, ok, store.data.user.budgetUrl);
    setTimeout(() => setSyncing(false), 1000); // UI visual delay
  };

  useEffect(() => {
    setTodayStr(getTodayFullRO());
    logAppOpen(store.data.user.name, store.data.user.budgetUrl);
    
    // Trigger the catch-up sync if the user is configured
    if (store.data.user.webhookUrl) {
      runCatchupSync(store.data, store.updateLastSyncDate);
    }
  }, [store.data.user.webhookUrl]); // re-run if they configure it

  // Determine if user must stay on Cont screen
  const isConfigured = store.data.user.webhookUrl && store.data.user.name;
  const currentTab = !isConfigured ? 'Cont' : activeTab;

  function renderScreen() {
    switch (currentTab) {
      case 'Obiceiuri':     return <Obiceiuri />;
      case 'Săptămână':     return <Saptamana />;
      case 'Analiză':       return <Analiza />;
      case 'Stare Mentală': return <StareMentala />;
      case 'Cont':          return <Cont />;
      default:              return <Obiceiuri />;
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg)',
      display: 'flex',
      flexDirection: 'column',
      position: 'relative',
    }}>
      <AmbientBG />

      {/* TOP BAR */}
      <header className="header-flex" style={{
        position: 'sticky', top: 0, zIndex: 50,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 24px',
        background: 'rgba(10,10,15,0.85)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--border)',
        flexShrink: 0,
      }}>
        {/* Left */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span className="hide-on-mobile" style={{ fontSize: 12, color: '#9ca3af', fontWeight: 500, letterSpacing: '0.05em' }}>
            quietprogressco
          </span>
          <span style={{ fontSize: 13, color: 'var(--emerald)', fontWeight: 600 }}>
            {todayStr}
          </span>
        </div>

        {/* Center motto */}
        <span className="hide-on-mobile" style={{ fontSize: 13, fontWeight: 500, color: '#ffffff', textAlign: 'center', position: 'absolute', left: '50%', transform: 'translateX(-50%)' }}>
          Pov: iei <span style={{ color: '#ef4444', fontWeight: 700 }}>2026</span> în serios
        </span>

        {/* Right */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {isConfigured && (
            <span className="hide-on-mobile" style={{ fontSize: 12, color: 'var(--cyan)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6 }}>
              <User size={14} /> {store.data.user.name}
            </span>
          )}

          {isConfigured && (
            <button
              onClick={handleManualSync}
              disabled={syncing}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                fontSize: 12, fontWeight: 500, color: syncing ? 'var(--bg)' : '#ffffff',
                textDecoration: 'none', background: syncing ? 'var(--cyan)' : 'rgba(34,211,238,0.1)',
                border: '1px solid rgba(34,211,238,0.2)', padding: '5px 10px', borderRadius: 8, 
                transition: 'all 0.2s', cursor: syncing ? 'wait' : 'pointer',
                opacity: syncing ? 0.8 : 1
              }}
              onMouseOver={e => !syncing && (e.currentTarget.style.background = 'rgba(34,211,238,0.2)')}
              onMouseOut={e => !syncing && (e.currentTarget.style.background = 'rgba(34,211,238,0.1)')}
            >
              <CloudUpload size={14} /> <span className="hide-on-mobile">{syncing ? 'Se salvează...' : 'Salvează Acum'}</span>
            </button>
          )}

          {/* Budget Link */}
          <a
            href={store.data.user?.budgetUrl || "https://docs.google.com/spreadsheets/"}
            target="_blank"
            rel="noreferrer"
            onClick={() => logBudgetLinkClick(store.data.user.name, store.data.user.budgetUrl)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              fontSize: 12, fontWeight: 500, color: '#ffffff',
              textDecoration: 'none', background: 'rgba(255,255,255,0.06)',
              padding: '6px 12px', borderRadius: 8, transition: 'background 0.2s'
            }}
            onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
            onMouseOut={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
          >
            <span className="hide-on-mobile">Buget Tracker</span> <ExternalLink size={12} />
          </a>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="mobile-reduce-pad" style={{ flex: 1, overflowY: 'auto', position: 'relative', zIndex: 1 }}>
        {renderScreen()}
      </main>

      {/* BOTTOM NAV */}
      <nav style={{
        position: 'sticky', bottom: 0, zIndex: 50,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 24px',
        background: 'rgba(10,10,15,0.92)',
        backdropFilter: 'blur(20px)',
        borderTop: '1px solid var(--border)',
        flexShrink: 0,
        minHeight: 52,
      }}>
        {/* Nav tabs left */}
        <div className="nav-tabs-wrapper" style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {NAV_TABS.map(tab => (
            <div
              key={tab}
              className={`nav-tab${currentTab === tab ? ' active' : ''}`}
              onClick={() => {
                if (!isConfigured) return; // Prevent leaving Cont if not configured
                setActiveTab(tab);
                logTabChange(tab, store.data.user.name);
              }}
              style={{ cursor: !isConfigured && tab !== 'Cont' ? 'not-allowed' : 'pointer', opacity: !isConfigured && tab !== 'Cont' ? 0.3 : 1 }}
            >
              {tab}
            </div>
          ))}
        </div>

        {/* Center Logo */}
        <div className="hide-on-mobile" style={{
          position: 'absolute', left: '50%', transform: 'translateX(-50%)',
          display: 'flex', alignItems: 'center', gap: 4,
          userSelect: 'none',
        }}>
          <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)' }}>made by</span>
          <a
            href="https://corneluu.github.io/corneluu/"
            target="_blank"
            rel="noreferrer"
            style={{ 
              fontSize: 12, fontWeight: 600, color: 'var(--cyan)', textDecoration: 'none',
              transition: 'color 0.2s, text-shadow 0.2s'
            }}
            onMouseOver={e => {
              e.currentTarget.style.color = '#ffffff';
              e.currentTarget.style.textShadow = '0 0 8px rgba(34,211,238,0.8)';
            }}
            onMouseOut={e => {
              e.currentTarget.style.color = 'var(--cyan)';
              e.currentTarget.style.textShadow = 'none';
            }}
          >
            cornel.
          </a>
        </div>

        {/* Right: empty spacer to balance */}
        <div className="hide-on-mobile" style={{ width: 280 }} />
      </nav>
    </div>
  );
}
