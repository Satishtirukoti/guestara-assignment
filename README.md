# Guestara Occupancy Dashboard

This is my submission for the Guestara frontend intern assignment. It's a hotel booking calendar that shows occupancy as an interactive heatmap — so the front desk can see at a glance how full the hotel is on any given day.

## How to run it

Make sure you have Node.js installed, then:

```bash
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

## What I built

### Core features
- **Month-view heatmap calendar** — each day cell is color-coded by occupancy (light blue → amber → red). The number on each cell (like 7/10) shows exactly how many of the 10 rooms are occupied that night.
- **Drag-to-select** — click and drag across days to select a date range. Works forward and backward, and across month boundaries onto the dimmed prev/next month days.
- **Booking detail panel** — shows all overlapping bookings for the selected range with guest name, room, dates, nights, status, source, and total amount. Includes sorting by check-in date, guest name, or room number.
- **Month navigation** — Previous, Next, and Today buttons.

### Open-scope features
- **Filtering** — narrow down by room type, booking status, or booking source. All views update accordingly. Options are derived dynamically from the data.
- **Stats strip** — month-level metrics: total revenue, average occupancy, total bookings, longest stay, and most-booked room type.
- **Guest search** — type a guest name to highlight their booking dates on the calendar with an amber outline, and filter the booking panel to matching guests.
- **CSV export** — download bookings in the selected date range as a CSV file.
- **Hover tooltips** — each day shows exact occupancy on hover with an animated tooltip.

## Tech used

React 19, Vite, no calendar libraries. All date logic is written from scratch using native Date objects (timezone-safe — no `toISOString()` for date comparisons). No date manipulation libraries used.

## Architecture

- **`utils/dateUtils.js`** — pure functions for date formatting, occupancy calculation, heatmap colors
- **`hooks/useBookings.js`** — data fetching with loading/error states
- **`hooks/useOccupancyMap.js`** — memoized occupancy computation shared between Calendar and StatsStrip
- **`components/`** — Calendar, BookingPanel, StatsStrip, SearchBar, ExportButton