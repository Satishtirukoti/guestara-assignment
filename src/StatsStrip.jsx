export default function StatsStrip({ bookings, currentDate }) {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthBookings = bookings.filter((b) => {
    const checkIn = new Date(b.checkIn);
    const checkOut = new Date(b.checkOut);
    const monthStart = new Date(year, month, 1);
    const monthEnd = new Date(year, month + 1, 0);
    return checkIn <= monthEnd && checkOut >= monthStart && b.status !== "cancelled";
  });

  const totalRevenue = monthBookings.reduce((sum, b) => sum + b.totalAmount, 0);

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  let totalOccupied = 0;
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d).toISOString().split("T")[0];
    const occupied = new Set();
    bookings.forEach((b) => {
      if (b.status === "cancelled") return;
      if (b.checkIn <= date && b.checkOut > date) occupied.add(b.roomNumber);
    });
    totalOccupied += occupied.size;
  }
  const avgOccupancy = Math.round((totalOccupied / (daysInMonth * 10)) * 100);

  const longestStay = monthBookings.reduce((max, b) => b.nights > max ? b.nights : max, 0);

  const roomCounts = {};
  monthBookings.forEach((b) => {
    roomCounts[b.roomType] = (roomCounts[b.roomType] || 0) + 1;
  });
  const mostBooked = Object.entries(roomCounts).sort((a, b) => b[1] - a[1])[0];

  const stats = [
    {
      label: "Total Revenue",
      value: `₹${totalRevenue.toLocaleString("en-IN")}`,
      color: "#16a34a",
    },
    {
      label: "Avg Occupancy",
      value: `${avgOccupancy}%`,
      color: avgOccupancy > 70 ? "#dc2626" : avgOccupancy > 40 ? "#f97316" : "#2563eb",
    },
    {
      label: "Total Bookings",
      value: monthBookings.length,
      color: "#7c3aed",
    },
    {
      label: "Longest Stay",
      value: `${longestStay} nights`,
      color: "#0891b2",
    },
    {
      label: "Top Room Type",
      value: mostBooked ? mostBooked[0] : "—",
      color: "#b45309",
    },
  ];

  return (
    <div className="stats-strip">
      {stats.map((s) => (
        <div key={s.label} className="stat-card">
          <div className="stat-label">{s.label}</div>
          <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
        </div>
      ))}
    </div>
  );
}