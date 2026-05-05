export default function BookingPanel({ bookings, selection }) {
  if (!selection) {
    return (
      <div className="booking-panel empty">
        <div className="panel-empty-state">
          <div className="empty-icon">📅</div>
          <p>Click or drag on the calendar to see bookings</p>
        </div>
      </div>
    );
  }

  const start = selection.start <= selection.end ? selection.start : selection.end;
  const end = selection.start <= selection.end ? selection.end : selection.start;

  const startStr = start.toISOString().split("T")[0];
  const endStr = end.toISOString().split("T")[0];

  const overlapping = bookings.filter((b) => {
    return b.checkIn <= endStr && b.checkOut > startStr;
  });

  const formatDate = (str) => {
    const d = new Date(str);
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  };

  const isSingleDay = startStr === endStr;

  const statusColor = {
    confirmed: "#16a34a",
    "checked-in": "#2563eb",
    "checked-out": "#6b7280",
    cancelled: "#dc2626",
  };

  return (
    <div className="booking-panel">
      <div className="panel-header">
        <h3>
          {isSingleDay
            ? `Bookings on ${formatDate(startStr)}`
            : `Bookings: ${formatDate(startStr)} — ${formatDate(endStr)}`}
        </h3>
        <span className="booking-count">{overlapping.length} booking{overlapping.length !== 1 ? "s" : ""}</span>
      </div>

      {overlapping.length === 0 ? (
        <div className="panel-empty-state">
          <div className="empty-icon">🏨</div>
          <p>No bookings for this period</p>
        </div>
      ) : (
        <div className="bookings-list">
          {overlapping.map((b) => (
            <div key={b.id} className="booking-card">
              <div className="booking-card-header">
                <span className="guest-name">{b.guestName}</span>
                <span className="booking-status" style={{ color: statusColor[b.status] }}>
                  {b.status}
                </span>
              </div>
              <div className="booking-details">
                <div className="detail-row">
                  <span className="detail-label">Room</span>
                  <span className="detail-value">#{b.roomNumber} — {b.roomType}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Check-in</span>
                  <span className="detail-value">{formatDate(b.checkIn)}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Check-out</span>
                  <span className="detail-value">{formatDate(b.checkOut)}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Nights</span>
                  <span className="detail-value">{b.nights}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Source</span>
                  <span className="detail-value">{b.source}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Total</span>
                  <span className="detail-value">₹{b.totalAmount.toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}