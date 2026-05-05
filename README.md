# Guestara Occupancy Dashboard

This is my submission for the Guestara frontend intern assignment. It's a hotel booking calendar that shows occupancy as a heatmap — so the front desk can see at a glance how full the hotel is on any given day.

## How to run it

Make sure you have Node.js installed, then:

```bash
npm install
npm run dev
```

That's it. Open http://localhost:5173 in your browser.

## What I built

The calendar shows one month at a time. Each day cell is color coded — light blue means the hotel is mostly empty, orange means it's filling up, and red means it's nearly or fully booked. The number on each cell (like 7/10) tells you exactly how many of the 10 rooms are occupied that night.

You can click any day to see which guests are staying that night, or click and drag across multiple days to see all overlapping bookings in that range. Dragging works in both directions.

The stats strip at the top updates based on the current month and any filters you apply — it shows total revenue, average occupancy, number of bookings, longest stay, and the most popular room type.

Filters let you narrow down by room type, booking status, or booking source. The heatmap updates accordingly.

## Tech used

React, Vite, date-fns. No calendar libraries — all the date logic is written from scratch.