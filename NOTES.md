# Notes

## Open-scope features I chose

### 1. Stats Strip (month-level metrics)
I built a stats strip that shows month-level metrics: total revenue, average occupancy percentage, total bookings, longest stay, and the most booked room type. I chose this because it's the most practical addition for a front desk tool. The calendar tells you *which* days are busy — the stats strip tells you *how* the month is performing overall. Both update instantly when you change filters, so a manager can do things like "show me only Suite bookings this month" and immediately see the revenue impact.

### 2. Filtering (room type, status, source)
Three dropdown filters let you narrow down the view by room type, booking status, or booking source. The heatmap, stats strip, and booking panel all update accordingly. Filter options are derived dynamically from the data so they'll adapt if the booking data changes.

### 3. Guest Search with calendar highlighting
A debounced search bar in the header lets you type a guest name (partial, case-insensitive). Matching booking dates are highlighted on the calendar with an amber outline, and the booking panel filters to show only matching guests. This makes it easy to answer "when is Priya staying?" at a glance.

### 4. CSV Export
When a date range is selected, an "Export CSV" button appears below the calendar. Clicking it downloads all overlapping bookings as a CSV file. Practical for reporting or handing off data to another tool.

### 5. Hover tooltip
Each day cell shows a tooltip on hover with the exact occupancy count ("7 of 10 rooms occupied"), including a subtle fade-in animation.

## Trade-offs I made

**Occupancy color scale** — I went with a 5-step gradient from light blue through amber to red. I considered a smooth continuous scale but discrete steps are easier to read at a glance, which matters more for a tool someone uses quickly between check-ins.

**Drag selection state** — I kept drag state local to the Calendar component using a ref for the dragging flag and useState for the drag start point. The final selection is lifted to App. This felt cleaner than lifting everything up, since the intermediate drag state is only relevant to the calendar itself.

**Timezone-safe date formatting** — I replaced `toISOString().split("T")[0]` with a local-date helper that uses `getFullYear()`, `getMonth()`, and `getDate()`. The `toISOString()` approach converts to UTC, which in IST (UTC+5:30) would shift midnight local time to the previous day, causing wrong occupancy counts.

**Memoization** — I added `useMemo` for the filtered bookings and the occupancy map (shared between Calendar and StatsStrip via a custom hook). For 200 bookings this isn't strictly needed, but it demonstrates good React thinking and would matter at scale.

**Dynamic filter options** — Filter dropdowns are derived from the actual booking data rather than hardcoded. This means the UI adapts if the dataset changes.

## What I would do differently with more time

- Add keyboard navigation — arrow keys to move between days, Shift+Arrow to extend selection
- Add a timeline/Gantt view per room so you can see each room's bookings side by side
- Write unit tests for the occupancy calculation logic and the drag selection behavior
- Add localStorage persistence for last-viewed month and active filters
- Make it responsive for tablet screens (not mobile, as the brief says desktop-only is fine)

## Checkout date convention

A booking with `checkIn: "2026-02-10"` and `checkOut: "2026-02-13"` counts as occupied on Feb 10, 11, and 12 — but NOT Feb 13. I implemented this as `checkIn <= date && checkOut > date` which correctly handles the inclusive check-in, exclusive check-out convention.

## Component architecture

```
src/
├── App.jsx              — Layout shell, state orchestration
├── utils/dateUtils.js   — Pure date/occupancy functions (timezone-safe)
├── hooks/
│   ├── useBookings.js   — Data fetching hook
│   └── useOccupancyMap.js — Memoized occupancy computation
├── components/
│   ├── Calendar.jsx     — Heatmap grid + drag selection
│   ├── BookingPanel.jsx — Side panel with booking details + sorting
│   ├── StatsStrip.jsx   — Month-level metrics
│   ├── SearchBar.jsx    — Debounced guest name search
│   └── ExportButton.jsx — CSV export for selected range
```