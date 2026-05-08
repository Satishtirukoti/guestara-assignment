import { useMemo, memo } from "react";
import { toDateString, TOTAL_ROOMS } from "../utils/dateUtils";

/**
 * Month-level stats strip: revenue, avg occupancy, bookings, longest stay, top room type.
 * Uses the pre-computed occupancyMap to avoid duplicate work.
 */
export default memo(function StatsStrip({ bookings, currentDate, occupancyMap }) {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const stats = useMemo(() => {
    const monthEnd = new Date(year, month + 1, 0);
    const monthStartStr = toDateString(new Date(year, month, 1));
    const monthEndStr = toDateString(monthEnd);
    const daysInMonth = monthEnd.getDate();

    const monthBookings = bookings.filter(
      (b) =>
        b.checkIn <= monthEndStr &&
        b.checkOut >= monthStartStr &&
        b.status !== "cancelled",
    );

    const totalRevenue = monthBookings.reduce(
      (sum, b) => sum + b.totalAmount,
      0,
    );

    let totalOccupied = 0;
    for (let d = 1; d <= daysInMonth; d++) {
      totalOccupied +=
        occupancyMap.get(toDateString(new Date(year, month, d))) ?? 0;
    }
    const avgOccupancy = Math.round((totalOccupied / (daysInMonth * TOTAL_ROOMS)) * 100);

    const longestStay = monthBookings.reduce((max, b) => {
      const nights = Math.round(
        (new Date(b.checkOut + 'T00:00:00') - new Date(b.checkIn + 'T00:00:00')) / 86400000,
      );
      return nights > max ? nights : max;
    }, 0);

    const roomCounts = {};
    monthBookings.forEach((b) => {
      roomCounts[b.roomType] = (roomCounts[b.roomType] || 0) + 1;
    });
    const mostBooked = Object.entries(roomCounts).sort(
      (a, b) => b[1] - a[1],
    )[0];

    return [
      {
        label: "Total Revenue",
        value: `₹${totalRevenue.toLocaleString("en-IN")}`,
        color: "#16a34a",
        icon: "💰",
      },
      {
        label: "Avg Occupancy",
        value: `${avgOccupancy}%`,
        color:
          avgOccupancy > 70
            ? "#ef4444"
            : avgOccupancy > 40
              ? "#f97316"
              : "#3b82f6",
        icon: "📊",
      },
      {
        label: "Total Bookings",
        value: monthBookings.length,
        color: "#7c3aed",
        icon: "📋",
      },
      {
        label: "Longest Stay",
        value: `${longestStay} nights`,
        color: "#0891b2",
        icon: "🌙",
      },
      {
        label: "Top Room Type",
        value: mostBooked ? mostBooked[0] : "—",
        color: "#b45309",
        icon: "🏆",
      },
    ];
  }, [bookings, year, month, occupancyMap]);

  return (
    <div className="stats-strip">
      {stats.map((s) => (
        <div key={s.label} className="stat-card">
          <div className="stat-icon">{s.icon}</div>
          <div className="stat-content">
            <div className="stat-label">{s.label}</div>
            <div className="stat-value" style={{ color: s.color }}>
              {s.value}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
});
