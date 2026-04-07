// Date Utilities

export const DAYS_RO_SHORT = ['Lu', 'Ma', 'Mi', 'Jo', 'Vi', 'Sâ', 'Du'];
export const DAYS_RO_LONG = ['Luni', 'Marți', 'Miercuri', 'Joi', 'Vineri', 'Sâmbătă', 'Duminică'];
export const MONTHS_RO = ['Ianuarie', 'Februarie', 'Martie', 'Aprilie', 'Mai', 'Iunie', 'Iulie', 'August', 'Septembrie', 'Octombrie', 'Noiembrie', 'Decembrie'];

// Format JS Date to "YYYY-MM-DD"
export function formatDateStr(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayStr() {
  return formatDateStr(new Date());
}

export function getTodayFullRO() {
  const d = new Date();
  const dayName = DAYS_RO_LONG[(d.getDay() + 6) % 7]; // Shift so Mon = 0
  return `${dayName}, ${d.getDate()} ${MONTHS_RO[d.getMonth()]} ${d.getFullYear()}`;
}

// Get the current rolling week (Monday to Sunday) that contains "Today"
export function getCurrentWeek() {
  const today = new Date();
  const day = today.getDay(); // 0 is Sunday, 1 is Monday ...
  const diffToMonday = today.getDate() - day + (day === 0 ? -6 : 1); // Adjust for Sunday
  
  const monday = new Date(today.setDate(diffToMonday));
  
  const week = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    week.push({
      dateStr: formatDateStr(d),
      shortName: DAYS_RO_SHORT[i],
      dateNum: d.getDate()
    });
  }
  return week;
}
