import { HABITS } from './store';
import { formatDateStr } from './dateUtils';
import { logCatchupSyncStart, logCatchupSyncDone } from './DiscordLogger';

// Helper to add Days
function addDays(dateStr, days) {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return formatDateStr(d);
}

// Ensure the start date isn't infinite if they just installed
const MAX_BACK_DAYS = 14; 

async function performFullSyncForDate(dateStr, storeData) {
  const { user, checks, mindset } = storeData;
  if (!user || !user.webhookUrl || !user.name) return false;

  // 1. DAILY
  const dayChecks = checks[dateStr] || {};
  const dayMind = mindset[dateStr] || { energy: 50, focus: 50, motivation: 50 };
  
  let doneArr = [];
  let missedArr = [];
  let rawList = [];
  
  HABITS.forEach(h => {
    const isDone = !!dayChecks[h.id];
    rawList.push({ label: h.label, done: isDone });
    if (isDone) doneArr.push(h.label); else missedArr.push(h.label);
  });

  const progressPct = Math.round((doneArr.length / HABITS.length) * 100);
  const globalScore = Math.round(((dayMind.energy + dayMind.focus + dayMind.motivation + progressPct) / 4) / 10);

  const dailyPayload = {
    date: dateStr, name: user.name, progressPct,
    energy: dayMind.energy, motivation: dayMind.motivation, focus: dayMind.focus,
    globalScore, habitsDone: doneArr, habitsMissed: missedArr
  };

  // 2. RAW
  const rawPayload = {
    date: dateStr, name: user.name, list: rawList
  };

  // 3. WEEKLY (Calculated relative to the target date)
  const targetDate = new Date(dateStr);
  let totalScore = 0; let habitCounts = {}; let validDays = 0;

  for (let i = 0; i < 7; i++) {
    const d = new Date(targetDate); d.setDate(targetDate.getDate() - i);
    const dStr = formatDateStr(d);
    
    if (checks[dStr]) {
      validDays++;
      let dayDone = 0;
      HABITS.forEach(h => {
        if (!habitCounts[h.label]) habitCounts[h.label] = 0;
        if (checks[dStr][h.id]) { dayDone++; habitCounts[h.label]++; }
      });
      const dMind = mindset[dStr] || { energy: 50, focus: 50, motivation: 50 };
      const dProg = (dayDone / HABITS.length) * 100;
      totalScore += (dMind.energy + dMind.focus + dMind.motivation + dProg) / 4;
    }
  }

  const avgScorePct = validDays > 0 ? Math.round(totalScore / validDays) : 0;
  let bestHabit = ''; let worstHabit = ''; let max = -1; let min = 999;
  Object.entries(habitCounts).forEach(([label, count]) => {
    if (count > max) { max = count; bestHabit = label; }
    if (count < min) { min = count; worstHabit = label; }
  });

  const startDate = new Date(targetDate.getFullYear(), 0, 1);
  const days = Math.floor((targetDate - startDate) / (24 * 60 * 60 * 1000));
  const weekNumber = Math.ceil(days / 7);
  const weeklyPayload = {
    weekLabel: `W${weekNumber} ${targetDate.getFullYear()}`,
    avgScorePct, bestHabit, worstHabit, name: user.name
  };

  const fullPayload = {
    daily: dailyPayload,
    weekly: weeklyPayload,
    user: { name: user.name, date: dateStr },
    habits: HABITS,
    raw: rawPayload
  };

  try {
    const res = await fetch(user.webhookUrl, {
      method: "POST",
      body: JSON.stringify({ type: 'FULL_SYNC', payload: fullPayload })
    });
    await res.text();
    return true;
  } catch (err) {
    console.error("Sync failed for date:", dateStr, err);
    return false;
  }
}

export async function runCatchupSync(storeData, updateLastSyncDate) {
  const { user, lastSyncDate } = storeData;
  if (!user || !user.webhookUrl || !user.name) return;

  const todayStr = formatDateStr(new Date());
  if (!lastSyncDate) {
    updateLastSyncDate(todayStr);
    return;
  }

  if (lastSyncDate >= todayStr) return;

  let loopDate = lastSyncDate;
  const d1 = new Date(lastSyncDate);
  const d2 = new Date(todayStr);
  const diffDays = Math.ceil(Math.abs(d2 - d1) / (1000 * 60 * 60 * 24));
  
  if (diffDays > MAX_BACK_DAYS) {
    loopDate = formatDateStr(new Date(d2.getTime() - (MAX_BACK_DAYS * 24 * 60 * 60 * 1000)));
  }

  logCatchupSyncStart(user.name, loopDate, todayStr, user.budgetUrl);
  let daysSynced = 0;

  while (loopDate < todayStr) {
    const success = await performFullSyncForDate(loopDate, storeData);
    if (success) {
      daysSynced++;
      loopDate = addDays(loopDate, 1);
      updateLastSyncDate(loopDate);
    } else {
      break; 
    }
  }

  if (daysSynced > 0) logCatchupSyncDone(user.name, daysSynced, user.budgetUrl);
}

export async function forceFullSync(storeData) {
  const todayStr = formatDateStr(new Date());
  return await performFullSyncForDate(todayStr, storeData);
}
