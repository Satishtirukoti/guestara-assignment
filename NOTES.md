# Notes

## Open scope feature I chose — Stats Strip

I built a stats strip that shows month-level metrics: total revenue, average occupancy percentage, total bookings, longest stay, and the most booked room type. I chose this because it's the most practical addition for a front desk tool. The calendar tells you *which* days are busy — the stats strip tells you *how* the month is performing overall. Both update instantly when you change filters, so a manager can do things like "show me only Suite bookings this month" and immediately see the revenue impact.

## Trade-offs I made

**Occupancy color scale** — I went with a 5-step gradient from light blue to red. I considered a smooth continuous scale but discrete steps are easier to read at a glance, which matters more for a tool someone uses quickly between check-ins.

**Drag selection state** — I kept drag state local to the Calendar component using a ref for the dragging flag and useState for the drag start point. The final selection is lifted to App. This felt cleaner than lifting everything up, since the intermediate drag state is only relevant to the calendar itself.

**No useMemo on occupancy calculation** — For 200 bookings this runs fast enough that memoization would add complexity without meaningful benefit. If the dataset grew to 10,000+ bookings I would memoize the per-day occupancy map.

**bookings.json loaded via fetch** — As required, I load it from the public folder using fetch rather than importing it as a module. This means the app correctly handles loading and error states.

## What I would do differently with more time

- Add keyboard navigation — arrow keys to move between days, shift+arrow to extend selection
- Add a timeline/gantt view per room so you can see each room's bookings side by side
- Add a search box to find bookings by guest name
- Write unit tests for the occupancy calculation logic since that's the most critical and bug-prone part
- The last row of the calendar gets slightly cut on smaller screens — I would fix this with a smarter height calculation

## Checkout date convention

A booking with checkIn: "2026-02-10" and checkOut: "2026-02-13" counts as occupied on Feb 10, 11, and 12 — but NOT Feb 13. I implemented this as `checkIn <= date && checkOut > date` which correctly handles the inclusive check-in, exclusive check-out convention.