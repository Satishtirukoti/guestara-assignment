import { useState, useEffect } from "react";
import Calendar from "./Calendar";
import BookingPanel from "./BookingPanel";
import StatsStrip from "./StatsStrip";
import "./App.css";

export default function App() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selection, setSelection] = useState(null);
  const [filters, setFilters] = useState({ roomType: "All", status: "All", source: "All" });

  useEffect(() => {
    fetch("/bookings.json")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load bookings");
        return res.json();
      })
      .then((data) => {
        setBookings(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const filteredBookings = bookings.filter((b) => {
    if (filters.roomType !== "All" && b.roomType !== filters.roomType) return false;
    if (filters.status !== "All" && b.status !== filters.status) return false;
    if (filters.source !== "All" && b.source !== filters.source) return false;
    return true;
  });

  const goToPrevMonth = () => { setCurrentDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1)); setSelection(null); };
  const goToNextMonth = () => { setCurrentDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1)); setSelection(null); };
  const goToToday = () => { setCurrentDate(new Date()); setSelection(null); };

  if (loading) return <div className="loading-screen"><div className="loading-spinner" /><p>Loading bookings...</p></div>;
  if (error) return <div className="error-screen"><h2>Failed to load bookings</h2><p>{error}</p><button onClick={() => window.location.reload()}>Retry</button></div>;

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-left">
          <h1>Guestara</h1>
          <span className="header-subtitle">Occupancy Dashboard</span>
        </div>
        <div className="filters">
          <select value={filters.roomType} onChange={(e) => setFilters((f) => ({ ...f, roomType: e.target.value }))}>
            <option value="All">All Room Types</option>
            <option value="Standard">Standard</option>
            <option value="Deluxe">Deluxe</option>
            <option value="Suite">Suite</option>
            <option value="Premium">Premium</option>
            <option value="Family">Family</option>
          </select>
          <select value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}>
            <option value="All">All Statuses</option>
            <option value="confirmed">Confirmed</option>
            <option value="checked-in">Checked In</option>
            <option value="checked-out">Checked Out</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <select value={filters.source} onChange={(e) => setFilters((f) => ({ ...f, source: e.target.value }))}>
            <option value="All">All Sources</option>
            <option value="Direct">Direct</option>
            <option value="OTA">OTA</option>
            <option value="Corporate">Corporate</option>
            <option value="Walk-in">Walk-in</option>
          </select>
        </div>
      </header>

      <StatsStrip bookings={filteredBookings} currentDate={currentDate} />

      <div className="main-content">
        <div className="calendar-section">
          <div className="month-nav">
            <button onClick={goToPrevMonth}>← Prev</button>
            <h2>{currentDate.toLocaleString("default", { month: "long" })} {currentDate.getFullYear()}</h2>
            <button onClick={goToToday}>Today</button>
            <button onClick={goToNextMonth}>Next →</button>
          </div>
          <Calendar currentDate={currentDate} bookings={filteredBookings} selection={selection} setSelection={setSelection} />
          <div className="legend">
            <span>Occupancy:</span>
            {[0,2,4,6,8,10].map((n) => (
              <div key={n} className="legend-item">
                <div className="legend-swatch" style={{ background: getOccupancyColor(n, 10) }} />
                <span>{n === 0 ? "0" : n === 10 ? "10" : `~${n}`}</span>
              </div>
            ))}
          </div>
        </div>
        <BookingPanel bookings={filteredBookings} selection={selection} />
      </div>
    </div>
  );
}

export function getOccupancyColor(occupied, total) {
  if (total === 0) return "#f0f0f0";
  const ratio = occupied / total;
  if (ratio === 0) return "#f8fafc";
  if (ratio <= 0.2) return "#dbeafe";
  if (ratio <= 0.4) return "#93c5fd";
  if (ratio <= 0.6) return "#fb923c";
  if (ratio <= 0.8) return "#f97316";
  return "#dc2626";
}