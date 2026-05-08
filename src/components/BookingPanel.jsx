import { useState, memo } from 'react';
import { toDateString, normalizeSelection } from '../utils/dateUtils';

const STATUS_COLORS = {
  confirmed: '#16a34a',
  checked_in: '#3b82f6',
  checked_out: '#6b7280',
  cancelled: '#ef4444',
};

function formatDate(str) {
  const d = new Date(str + 'T00:00:00');
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

/**
 * Side panel showing bookings that overlap the selected date range.
 * Supports sorting and search term filtering.
 */
export default memo(function BookingPanel({ bookings, selection, searchTerm }) {
  const [sortBy, setSortBy] = useState('checkIn');

  if (!selection) {
    return (
      <div className="booking-panel empty">
        <div className="panel-empty-state">
          <div className="empty-icon">📅</div>
          <h3>Select dates to view bookings</h3>
          <p>Click or drag on the calendar to see booking details for that period</p>
        </div>
      </div>
    );
  }

  const norm = normalizeSelection(selection);
  const startStr = toDateString(norm.start);
  const endStr = toDateString(norm.end);

  let overlapping = bookings.filter((b) => b.checkIn <= endStr && b.checkOut > startStr);

  if (searchTerm) {
    overlapping = overlapping.filter((b) =>
      b.guestName.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }

  const sorted = [...overlapping].sort((a, b) => {
    if (sortBy === 'checkIn') return a.checkIn.localeCompare(b.checkIn);
    if (sortBy === 'guest') return a.guestName.localeCompare(b.guestName);
    if (sortBy === 'room') return String(a.roomNumber).localeCompare(String(b.roomNumber));
    return 0;
  });

  const isSingleDay = startStr === endStr;
  const totalRevenue = sorted.reduce((sum, b) => sum + (b.status !== 'cancelled' ? b.totalAmount : 0), 0);

  return (
    <div className="booking-panel">
      <div className="panel-header">
        <div>
          <h3>
            {isSingleDay
              ? `Bookings on ${formatDate(startStr)}`
              : `${formatDate(startStr)} — ${formatDate(endStr)}`}
          </h3>
          <span className="booking-count">
            {sorted.length} booking{sorted.length !== 1 ? 's' : ''}
            {totalRevenue > 0 && ` · ₹${totalRevenue.toLocaleString('en-IN')}`}
          </span>
        </div>
      </div>

      <div className="panel-controls">
        <label className="sort-label">Sort by</label>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="checkIn">Check-in date</option>
          <option value="guest">Guest name</option>
          <option value="room">Room number</option>
        </select>
      </div>

      {sorted.length === 0 ? (
        <div className="panel-empty-state">
          <div className="empty-icon">🏨</div>
          <p>No bookings for this period</p>
        </div>
      ) : (
        <div className="bookings-list">
          {sorted.map((b) => (
            <div key={b.id} className="booking-card" style={{ '--status-color': STATUS_COLORS[b.status] }}>
              <div className="booking-card-header">
                <span className="guest-name">{b.guestName}</span>
                <span className="booking-status" style={{ color: STATUS_COLORS[b.status] }}>
                  {b.status}
                </span>
              </div>
              <div className="booking-details">
                <div className="detail-row">
                  <span className="detail-label">Room</span>
                  <span className="detail-value">#{b.roomNumber} · {b.roomType}</span>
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
                  <span className="detail-value">{Math.round((new Date(b.checkOut + 'T00:00:00') - new Date(b.checkIn + 'T00:00:00')) / 86400000)}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Source</span>
                  <span className="detail-value">{b.source}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Total</span>
                  <span className="detail-value">₹{b.totalAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
});
