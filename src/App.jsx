import { useState, useMemo, useCallback } from 'react';
import { useBookings } from './hooks/useBookings';
import { useOccupancyMap } from './hooks/useOccupancyMap';
import { toDateString, getOccupancyColor, TOTAL_ROOMS } from './utils/dateUtils';
import Calendar from './components/Calendar';
import BookingPanel from './components/BookingPanel';
import StatsStrip from './components/StatsStrip';
import SearchBar from './components/SearchBar';
import ExportButton from './components/ExportButton';
import './App.css';

export default function App() {
  const { bookings, loading, error } = useBookings();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selection, setSelection] = useState(null);
  const [filters, setFilters] = useState({ roomType: 'All', status: 'All', source: 'All' });
  const [searchTerm, setSearchTerm] = useState('');

  // Derive filter options dynamically from data
  const filterOptions = useMemo(() => {
    const roomTypes = new Set();
    const statuses = new Set();
    const sources = new Set();
    bookings.forEach((b) => {
      roomTypes.add(b.roomType);
      statuses.add(b.status);
      sources.add(b.source);
    });
    return {
      roomTypes: ['All', ...Array.from(roomTypes).sort()],
      statuses: ['All', ...Array.from(statuses).sort()],
      sources: ['All', ...Array.from(sources).sort()],
    };
  }, [bookings]);

  // Memoize filtered bookings — only recompute when bookings or filters change
  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (filters.roomType !== 'All' && b.roomType !== filters.roomType) return false;
      if (filters.status !== 'All' && b.status !== filters.status) return false;
      if (filters.source !== 'All' && b.source !== filters.source) return false;
      return true;
    });
  }, [bookings, filters]);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const occupancyMap = useOccupancyMap(year, month, filteredBookings);

  // Search: compute highlighted date strings for calendar
  const highlightedDates = useMemo(() => {
    if (!searchTerm) return null;
    const dates = new Set();
    filteredBookings.forEach((b) => {
      if (!b.guestName.toLowerCase().includes(searchTerm.toLowerCase())) return;
      if (b.status === 'cancelled') return;
      const start = new Date(b.checkIn + 'T00:00:00');
      const end = new Date(b.checkOut + 'T00:00:00');
      const cursor = new Date(start);
      while (cursor < end) {
        dates.add(toDateString(cursor));
        cursor.setDate(cursor.getDate() + 1);
      }
    });
    return dates;
  }, [searchTerm, filteredBookings]);

  const goToPrevMonth = () => { setCurrentDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1)); setSelection(null); };
  const goToNextMonth = () => { setCurrentDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1)); setSelection(null); };
  const goToToday = () => { setCurrentDate(new Date()); setSelection(null); };

  const handleSearch = useCallback((term) => setSearchTerm(term), []);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner" />
        <p>Loading bookings...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-screen">
        <div className="error-icon">⚠️</div>
        <h2>Failed to load bookings</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
  }

  const monthLabel = currentDate.toLocaleString('default', { month: 'long' });

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-left">
          <h1>Guestara</h1>
          <span className="header-subtitle">Occupancy Dashboard</span>
        </div>
        <div className="header-actions">
          <SearchBar onSearch={handleSearch} />
          <div className="filters">
            <select value={filters.roomType} onChange={(e) => setFilters((f) => ({ ...f, roomType: e.target.value }))}>
              {filterOptions.roomTypes.map((t) => (
                <option key={t} value={t}>{t === 'All' ? 'All Room Types' : t}</option>
              ))}
            </select>
            <select value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}>
              {filterOptions.statuses.map((s) => (
                <option key={s} value={s}>{s === 'All' ? 'All Statuses' : s}</option>
              ))}
            </select>
            <select value={filters.source} onChange={(e) => setFilters((f) => ({ ...f, source: e.target.value }))}>
              {filterOptions.sources.map((s) => (
                <option key={s} value={s}>{s === 'All' ? 'All Sources' : s}</option>
              ))}
            </select>
          </div>
        </div>
      </header>

      <StatsStrip bookings={filteredBookings} currentDate={currentDate} occupancyMap={occupancyMap} />

      <div className="main-content">
        <div className="calendar-section">
          <div className="month-nav">
            <button onClick={goToPrevMonth} aria-label="Previous month">
              <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16"><path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
            </button>
            <h2>{monthLabel} {year}</h2>
            <button className="today-btn" onClick={goToToday}>Today</button>
            <button onClick={goToNextMonth} aria-label="Next month">
              <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16"><path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd"/></svg>
            </button>
          </div>
          <Calendar
            currentDate={currentDate}
            occupancyMap={occupancyMap}
            selection={selection}
            setSelection={setSelection}
            highlightedDates={highlightedDates}
          />
          <div className="calendar-footer">
            <div className="legend">
              <span>Occupancy:</span>
              {[0, 2, 4, 6, 8, 10].map((n) => (
                <div key={n} className="legend-item">
                  <div className="legend-swatch" style={{ background: getOccupancyColor(n, TOTAL_ROOMS) }} />
                  <span>{n}</span>
                </div>
              ))}
            </div>
            <ExportButton bookings={filteredBookings} selection={selection} />
          </div>
        </div>
        <BookingPanel bookings={filteredBookings} selection={selection} searchTerm={searchTerm} />
      </div>
    </div>
  );
}