/**
 * Timezone-safe YYYY-MM-DD formatter.
 * Using toISOString() converts to UTC which shifts dates in IST (UTC+5:30).
 * This uses local date components instead.
 */
export function toDateString(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isInRange(date, selection) {
  if (!selection) return false;
  const s = selection.start <= selection.end ? selection.start : selection.end;
  const e = selection.start <= selection.end ? selection.end : selection.start;
  const t = date.getTime();
  return t >= s.getTime() && t <= e.getTime();
}

/**
 * Normalize selection so start <= end regardless of drag direction.
 */
export function normalizeSelection(selection) {
  if (!selection) return null;
  if (selection.start <= selection.end) return { start: selection.start, end: selection.end };
  return { start: selection.end, end: selection.start };
}

/**
 * Generate the 42-cell grid (6 rows × 7 cols) for a given month.
 * Includes trailing days from prev month and leading days from next month.
 * Week starts on Sunday.
 */
export function getMonthDays(year, month) {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startOffset = firstDay.getDay();
  const days = [];

  for (let i = 0; i < startOffset; i++) {
    days.push({ date: new Date(year, month, -startOffset + i + 1), isCurrentMonth: false });
  }
  for (let i = 1; i <= lastDay.getDate(); i++) {
    days.push({ date: new Date(year, month, i), isCurrentMonth: true });
  }
  const remaining = 42 - days.length;
  for (let i = 1; i <= remaining; i++) {
    days.push({ date: new Date(year, month + 1, i), isCurrentMonth: false });
  }
  return days;
}

/**
 * 5-step heatmap color scale.
 * Gradient: empty → sky blue → amber → orange → red
 */
export function getOccupancyColor(occupied, total) {
  if (total === 0) return '#f1f5f9';
  const ratio = occupied / total;
  if (ratio === 0) return '#f8fafc';
  if (ratio <= 0.2) return '#dbeafe';
  if (ratio <= 0.4) return '#93c5fd';
  if (ratio <= 0.6) return '#fbbf24';
  if (ratio <= 0.8) return '#f97316';
  return '#ef4444';
}

/**
 * Build occupancy map: Map<dateString, number> for an array of Date objects.
 * Only counts non-cancelled bookings. Uses inclusive check-in, exclusive check-out.
 */
export function buildOccupancyMap(dates, bookings) {
  const map = new Map();
  for (const date of dates) {
    const d = toDateString(date);
    const rooms = new Set();
    for (const b of bookings) {
      if (b.status === 'cancelled') continue;
      if (b.checkIn <= d && b.checkOut > d) {
        rooms.add(b.roomNumber);
      }
    }
    map.set(d, rooms.size);
  }
  return map;
}
