import { useState, useRef } from "react";
import { getOccupancyColor } from "./App";

function getOccupancyForDay(date, bookings) {
  const d = date.toISOString().split("T")[0];
  const occupied = new Set();
  bookings.forEach((b) => {
    if (b.status === "cancelled") return;
    if (b.checkIn <= d && b.checkOut > d) {
      occupied.add(b.roomNumber);
    }
  });
  return occupied.size;
}

function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isInRange(date, selection) {
  if (!selection) return false;
  const start =
    selection.start <= selection.end ? selection.start : selection.end;
  const end =
    selection.start <= selection.end ? selection.end : selection.start;
  return date >= start && date <= end;
}

export default function Calendar({
  currentDate,
  bookings,
  selection,
  setSelection,
}) {
  const [dragStart, setDragStart] = useState(null);
  const isDragging = useRef(false);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startOffset = firstDay.getDay();

  const days = [];

  for (let i = 0; i < startOffset; i++) {
    const d = new Date(year, month, -startOffset + i + 1);
    days.push({ date: d, isCurrentMonth: false });
  }

  for (let i = 1; i <= lastDay.getDate(); i++) {
    days.push({ date: new Date(year, month, i), isCurrentMonth: true });
  }

  const remaining = 42 - days.length;
  for (let i = 1; i <= remaining; i++) {
    days.push({ date: new Date(year, month + 1, i), isCurrentMonth: false });
  }

  const handleMouseDown = (date) => {
    isDragging.current = true;
    setDragStart(date);
    setSelection({ start: date, end: date });
  };

  const handleMouseEnter = (date) => {
    if (!isDragging.current || !dragStart) return;
    setSelection({ start: dragStart, end: date });
  };

  const handleMouseUp = () => {
    isDragging.current = false;
    setDragStart(null);
  };

  const today = new Date();

  return (
    <div
      className="calendar"
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <div className="calendar-header">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d} className="day-name">
            {d}
          </div>
        ))}
      </div>
      <div className="calendar-grid">
        {days.map(({ date, isCurrentMonth }, i) => {
          const occupied = getOccupancyForDay(date, bookings);
          const color = getOccupancyColor(occupied, 10);
          const selected = isInRange(date, selection);
          const isToday = isSameDay(date, today);

          return (
            <div
              key={i}
              className={`day-cell ${!isCurrentMonth ? "other-month" : ""} ${selected ? "selected" : ""} ${isToday ? "today" : ""}`}
              style={{ background: selected ? undefined : color }}
              onMouseDown={() => handleMouseDown(date)}
              onMouseEnter={() => handleMouseEnter(date)}
            >
              <span className="day-number">{date.getDate()}</span>
              <div className="tooltip">{occupied} of 10 rooms occupied</div>
              {isCurrentMonth && (
                <span className="occupancy-count">{occupied}/10</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
