// Return a saved expense date for display, such as "Today" or "10/25/2026".
export function formatExpenseDate(date, today) {
  if (date === today) return "Today";
  const [year, month, day] = date.split("-");
  return `${month}/${day}/${year}`;
}

// Return today's date as YYYY-MM-DD using the phone's local time.
export function getLocalDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Find the configured first day for the week that contains the given date.
export function getStartOfWeek(date = new Date(), weekStartsOn = 1) {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  start.setDate(start.getDate() - ((start.getDay() - weekStartsOn + 7) % 7));
  return getLocalDate(start);
}

// Return the first day of the month that contains the given date.
export function getStartOfMonth(date = new Date()) {
  return getLocalDate(new Date(date.getFullYear(), date.getMonth(), 1));
}

// Move a YYYY-MM-DD date by a number of local calendar days.
export function addDays(date, amount) {
  const [year, month, day] = date.split("-").map(Number);
  const next = new Date(year, month - 1, day);
  next.setDate(next.getDate() + amount);
  return getLocalDate(next);
}

// Make a list of dates for today and the six previous days.
export function getLastSevenDays(date = new Date()) {
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    day.setDate(day.getDate() - (6 - index));
    return getLocalDate(day);
  });
}
