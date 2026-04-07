import React, { useState } from 'react';
import { useStore } from '../store';
import { Server, User, Link as LinkIcon, CheckCircle } from 'lucide-react';
import { logAccountSave } from '../DiscordLogger';

export default function Cont() {
  const { data, setUser } = useStore();
  const [name, setName] = useState(data.user.name || '');
  const [url, setUrl] = useState(data.user.webhookUrl || '');
  const [budgetUrl, setBudgetUrl] = useState(data.user.budgetUrl || '');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    
    // Check if the webhook URL is valid
    if (url && !url.trim().startsWith('https://script.google.com/macros/s')) {
      setError('Eroare: Webhook URL-ul trebuie să înceapă cu "https://script.google.com/macros/s". Te rugăm să urmezi pașii din tutorial.');
      return;
    }
    
    setError('');
    setUser(name, url, budgetUrl);
    logAccountSave(name, !!url, budgetUrl);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div style={{ padding: '24px' }}>
      <div className="glass-card" style={{ padding: '36px', maxWidth: 800, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 24 }}>
        
        <div style={{ textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', padding: '16px', background: 'rgba(34,211,238,0.1)', borderRadius: '50%', marginBottom: 16 }}>
            <Server size={32} color="var(--cyan)" />
          </div>
          <h2 style={{ margin: '0 0 8px', fontSize: 24, fontWeight: 600 }}>Setări Cont & Bază de Date</h2>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            Quiet Progress nu stochează datele tale pe serverele noastre.
            Conectează-ți propriul Google Spreadsheet folosind un Webhook URL, iar rapoartele zilnice vor fi stocate acolo automat.
          </p>
        </div>

        {/* Tutorial Section */}
        <div style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: '20px' }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 600, color: 'var(--emerald)', display: 'flex', alignItems: 'center', gap: 8 }}>
            📖 Cum obții Webhook URL-ul (Tutorial cu 5 pași rapizi)
          </h3>
          <ol style={{ margin: 0, paddingLeft: 20, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <li><b>Pasul 1:</b> Mergi la <a href="https://sheets.new" target="_blank" rel="noreferrer" style={{ color: 'var(--cyan)' }}>sheets.new</a> și creează un document nou. Adaugă două tab-uri în josul paginii numite exact: <code>RapoarteZilnice</code> și <code>RapoarteSaptamanale</code>.</li>
            <li><b>Pasul 2:</b> Din meniul de sus, apasă pe <b>Extensii &gt; Apps Script</b>. Se va deschide un ecran cu cod.</li>
            <li><b>Pasul 3:</b> Șterge codul de acolo și lipește <a href="https://pastebin.com/raw/u9eNWeM7" target="_blank" rel="noreferrer" style={{ color: 'var(--cyan)' }}>codul oficial Quiet Progress (pe care ți l-a furnizat asistentul AI anterior)</a>. Apasă pe Salvare (discheta 💾).</li>
            <li><b>Pasul 4:</b> Apasă butonul albastru <b>Implementare (Deploy) &gt; Implementare Nouă</b>. Alege tipul "Aplicație web" (Web app). La acces selectează "Oricine" (Anyone). Apasă Deploy și acceptă riscul de securitate (Advanced &gt; Go to Project).</li>
            <li><b>Pasul 5:</b> Va fi generat un <b>Web app URL</b> uriaș. Copiază-l și lipește-l în câmpul de mai jos!</li>
          </ol>
        </div>

        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Nume */}
          <div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 8 }}>
              <User size={14} /> Numele tău
            </label>
            <input 
              type="text" 
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Ex: Sorin"
              style={{
                width: '100%', padding: '12px 16px', background: 'rgba(0,0,0,0.2)',
                border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8,
                color: 'white', fontSize: 14, outline: 'none', transition: 'border 0.2s'
              }}
              onFocus={e => e.target.style.borderColor = 'var(--cyan)'}
              onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
            />
          </div>

          {/* Webhook URL */}
          <div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 8 }}>
              <LinkIcon size={14} /> Google Apps Script Webhook URL (Obligatoriu)
            </label>
            <input 
              type="url" 
              required
              value={url}
              onChange={e => setUrl(e.target.value)}
              placeholder="https://script.google.com/macros/s/..."
              style={{
                width: '100%', padding: '12px 16px', background: 'rgba(0,0,0,0.2)',
                border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8,
                color: 'white', fontSize: 14, outline: 'none', transition: 'border 0.2s'
              }}
              onFocus={e => e.target.style.borderColor = 'var(--cyan)'}
              onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
            />
          </div>

          {/* Budget URL */}
          <div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 8 }}>
              <LinkIcon size={14} /> Link Google Sheets pt. Buget Tracker (Opțional)
            </label>
            <input 
              type="url" 
              value={budgetUrl}
              onChange={e => setBudgetUrl(e.target.value)}
              placeholder="https://docs.google.com/spreadsheets/d/..."
              style={{
                width: '100%', padding: '12px 16px', background: 'rgba(0,0,0,0.2)',
                border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8,
                color: 'white', fontSize: 14, outline: 'none', transition: 'border 0.2s'
              }}
              onFocus={e => e.target.style.borderColor = 'var(--cyan)'}
              onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
            />
          </div>

          {error && (
            <div style={{ color: '#f43f5e', fontSize: 13, background: 'rgba(244,63,94,0.1)', padding: '10px 14px', borderRadius: 8, border: '1px solid rgba(244,63,94,0.2)', lineHeight: 1.4 }}>
              ⚠️ {error}
            </div>
          )}

          <button 
            type="submit"
            style={{
              marginTop: 10, padding: '12px', background: saved ? 'var(--emerald)' : 'var(--cyan)',
              color: '#0a0a0f', fontWeight: 600, fontSize: 14, border: 'none', borderRadius: 8,
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              transition: 'background 0.2s, transform 0.1s'
            }}
            onMouseDown={e => e.currentTarget.style.transform = 'scale(0.98)'}
            onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
          >
            {saved ? <><CheckCircle size={18} /> Salvat! Deschide tab-ul Obiceiuri.</> : 'Salvează și Conectează-te'}
          </button>
        </form>

      </div>
    </div>
  );
}
