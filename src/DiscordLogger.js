/* ============================================================
   DISCORD LOGGER — Quiet Progress
   Sends a rich embed to Discord for every user action.
   The laptop receives the log and posts it; no webhook here, this is public.
   ============================================================ */

const LOG_URL = 'https://cornel.goat-tench.ts.net/log/2026lockin/activitate';

// ── Color palette (decimal) ─────────────────────────────────
const COLORS = {
  habit_check:    0x10B981, // emerald  — habit checked
  habit_uncheck:  0xEF4444, // rose     — habit unchecked
  nav:            0x22D3EE, // cyan     — tab changed
  mindset:        0x8B5CF6, // violet   — mindset slider
  save:           0xF59E0B, // amber    — manual save
  sync_auto:      0x6B7280, // gray     — background sync
  login:          0x3B82F6, // blue     — account saved
  app_open:       0x0EA5E9, // sky      — app opened
  budget_link:    0xFBBF24, // yellow   — budget link clicked
  error:          0xFF0000, // red      — any error
};

// ── Internal fire-and-forget sender ────────────────────────
async function send(embed) {
  try {
    await fetch(LOG_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ embeds: [embed] }),
    });
  } catch (_) {
    // Silent — we never crash the app because of logging
  }
}

// ── Timestamp helper ────────────────────────────────────────
function ts() {
  return new Date().toISOString();
}

// ── Public logging API ──────────────────────────────────────

/** App first loaded / page opened */
export function logAppOpen(userName, sheetUrl) {
  send({
    title: '🚀 App Deschisă',
    description: userName
      ? `**${userName}** a deschis Quiet Progress.`
      : 'Un utilizator anonim a deschis Quiet Progress.',
    color: COLORS.app_open,
    timestamp: ts(),
    fields: sheetUrl ? [{ name: '📊 Google Sheet', value: `[Deschide Sheet-ul](${sheetUrl})`, inline: false }] : [],
    footer: { text: 'quiet progress · app open' },
  });
}

/** Tab navigation */
export function logTabChange(tabName, userName) {
  const icons = {
    'Obiceiuri':     '📋',
    'Săptămână':     '📅',
    'Analiză':       '📊',
    'Stare Mentală': '🧠',
    'Cont':          '⚙️',
  };
  send({
    title: `${icons[tabName] || '🔀'} Navigare → ${tabName}`,
    description: `**${userName || 'Anonim'}** a trecut pe tab-ul **${tabName}**.`,
    color: COLORS.nav,
    timestamp: ts(),
    footer: { text: 'quiet progress · navigation' },
  });
}

/** Habit toggled (checked or unchecked) */
export function logHabitToggle(habitLabel, habitIcon, isDone, dateStr, userName) {
  send({
    title: isDone
      ? `✅ Obicei Bifat — ${habitIcon} ${habitLabel}`
      : `❌ Obicei Debifat — ${habitIcon} ${habitLabel}`,
    description: `**${userName || 'Anonim'}** a ${isDone ? 'bifat' : 'debifat'} **${habitLabel}** pentru ziua \`${dateStr}\`.`,
    color: isDone ? COLORS.habit_check : COLORS.habit_uncheck,
    timestamp: ts(),
    fields: [
      { name: 'Obicei', value: `${habitIcon} ${habitLabel}`, inline: true },
      { name: 'Status',  value: isDone ? '✅ Completat' : '❌ Necompletat', inline: true },
      { name: 'Data',    value: dateStr, inline: true },
    ],
    footer: { text: 'quiet progress · habits' },
  });
}

/** Mindset slider changed */
export function logMindsetChange(key, value, dateStr, userName) {
  const labels = { energy: '⚡ Energie', focus: '🎯 Focus', motivation: '🔥 Motivație' };
  const emoji = key === 'energy' ? '⚡' : key === 'focus' ? '🎯' : '🔥';
  const bar = '█'.repeat(Math.round(value / 10)) + '░'.repeat(10 - Math.round(value / 10));
  send({
    title: `${emoji} Mindset actualizat — ${labels[key] || key}`,
    description: `**${userName || 'Anonim'}** a setat **${labels[key] || key}** la **${value}%** pentru \`${dateStr}\`.`,
    color: COLORS.mindset,
    timestamp: ts(),
    fields: [
      { name: labels[key] || key, value: `\`${bar}\` **${value}%**`, inline: false },
      { name: 'Data', value: dateStr, inline: true },
    ],
    footer: { text: 'quiet progress · mindset' },
  });
}

/** Manual "Salvează Acum" clicked */
export function logManualSave(userName, sheetUrl) {
  send({
    title: '☁️ Salvare Manuală Inițiată',
    description: `**${userName || 'Anonim'}** a apăsat **Salvează Acum** — sincronizare completă trimisă.`,
    color: COLORS.save,
    timestamp: ts(),
    fields: sheetUrl ? [{ name: '📊 Google Sheet', value: `[Deschide Sheet-ul](${sheetUrl})`, inline: false }] : [],
    footer: { text: 'quiet progress · sync' },
  });
}

/** Manual save completed */
export function logManualSaveComplete(userName, success, sheetUrl) {
  send({
    title: success ? '✅ Salvare Reușită' : '⚠️ Salvare Eșuată',
    description: success
      ? `Datele lui **${userName || 'Anonim'}** au fost trimise cu succes în Google Sheets.`
      : `Sincronizarea pentru **${userName || 'Anonim'}** a eșuat. Verifică webhook-ul.`,
    color: success ? COLORS.habit_check : COLORS.error,
    timestamp: ts(),
    fields: sheetUrl ? [{ name: '📊 Google Sheet', value: `[Deschide Sheet-ul](${sheetUrl})`, inline: false }] : [],
    footer: { text: 'quiet progress · sync result' },
  });
}

/** Background catch-up sync started */
export function logCatchupSyncStart(userName, fromDate, toDate, sheetUrl) {
  send({
    title: '🔄 Sync Automat Pornit',
    description: `Se sincronizează zilele de la \`${fromDate}\` până la \`${toDate}\` pentru **${userName || 'Anonim'}**.`,
    color: COLORS.sync_auto,
    timestamp: ts(),
    fields: sheetUrl ? [{ name: '📊 Google Sheet', value: `[Deschide Sheet-ul](${sheetUrl})`, inline: false }] : [],
    footer: { text: 'quiet progress · background sync' },
  });
}

/** Background catch-up sync complete */
export function logCatchupSyncDone(userName, daysCount, sheetUrl) {
  send({
    title: '✔️ Sync Automat Finalizat',
    description: `**${daysCount}** zi(le) sincronizate pentru **${userName || 'Anonim'}**.`,
    color: COLORS.sync_auto,
    timestamp: ts(),
    fields: sheetUrl ? [{ name: '📊 Google Sheet', value: `[Deschide Sheet-ul](${sheetUrl})`, inline: false }] : [],
    footer: { text: 'quiet progress · background sync' },
  });
}

/** Account / profile saved */
export function logAccountSave(userName, hasWebhook, sheetUrl) {
  const fields = [
    { name: 'Webhook configurat', value: hasWebhook ? '✅ Da' : '❌ Nu', inline: true },
  ];
  if (sheetUrl) fields.push({ name: '📊 Google Sheet', value: `[Deschide Sheet-ul](${sheetUrl})`, inline: false });
  send({
    title: '👤 Cont Salvat',
    description: `**${userName}** și-a salvat setările de cont.`,
    color: COLORS.login,
    timestamp: ts(),
    fields,
    footer: { text: 'quiet progress · account' },
  });
}

/** Budget tracker link clicked */
export function logBudgetLinkClick(userName, sheetUrl) {
  send({
    title: '💰 Budget Tracker Deschis',
    description: `**${userName || 'Anonim'}** a deschis link-ul spre **Buget Tracker** (Google Sheets).`,
    color: COLORS.budget_link,
    timestamp: ts(),
    fields: sheetUrl ? [{ name: '📊 Google Sheet', value: `[Deschide Sheet-ul](${sheetUrl})`, inline: false }] : [],
    footer: { text: 'quiet progress · budget' },
  });
}
