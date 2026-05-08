import { normalizeSelection, toDateString } from '../utils/dateUtils';

/**
 * Exports selected-range bookings as a downloadable CSV file.
 * Only renders when a selection is active.
 */
export default function ExportButton({ bookings, selection }) {
  if (!selection) return null;

  const handleExport = () => {
    const norm = normalizeSelection(selection);
    const startStr = toDateString(norm.start);
    const endStr = toDateString(norm.end);

    const overlapping = bookings.filter((b) => b.checkIn <= endStr && b.checkOut > startStr);
    if (overlapping.length === 0) return;

    const headers = ['ID', 'Guest Name', 'Room', 'Room Type', 'Check-in', 'Check-out', 'Nights', 'Status', 'Source', 'Rate/Night', 'Total'];
    const rows = overlapping.map((b) => {
      const nights = Math.round(
        (new Date(b.checkOut + 'T00:00:00') - new Date(b.checkIn + 'T00:00:00')) / 86400000
      );
      const ratePerNight = nights > 0 ? Math.round(b.totalAmount / nights) : 0;
      return [
        b.id, b.guestName, b.roomNumber, b.roomType,
        b.checkIn, b.checkOut, nights, b.status,
        b.source, ratePerNight, b.totalAmount,
      ];
    });

    const csv = [headers, ...rows].map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bookings_${startStr}_to_${endStr}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <button className="export-btn" onClick={handleExport} title="Export selected bookings as CSV">
      <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14">
        <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
      </svg>
      Export CSV
    </button>
  );
}
