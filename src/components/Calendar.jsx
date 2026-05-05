import { useState, useRef, useCallback } from 'react';
import { getMonthDays, toDateString, isSameDay, isInRange, getOccupancyColor } from '../utils/dateUtils';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/**
 * Month-view calendar grid with occupancy heatmap.
 * Supports drag-to-select date ranges and search highlighting.
 *
 * Props:
 *  - currentDate: Date object for the displayed month
 *  - occupancyMap: Map<dateString, number> from useOccupancyMap
 *  - selection: { start: Date, end: Date } | null
 *  - setSelection: function to update selection
 *  - highlightedDates: Set<dateString> | null — dates matching a search query
 */
export default function Calendar({ currentDate, occupancyMap, selection, setSelection, highlightedDates }) {
  const [dragStart, setDragStart] = useState(null);
  const isDragging = useRef(false);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const days = getMonthDays(year, month);
  const today = new Date();

  const handleMouseDown = useCallback((date) => {
    isDragging.current = true;
    setDragStart(date);
    setSelection({ start: date, end: date });
  }, [setSelection]);

  const handleMouseEnter = useCallback((date) => {
    if (!isDragging.current || !dragStart) return;
    setSelection({ start: dragStart, end: date });
  }, [dragStart, setSelection]);

  const handleMouseUp = useCallback(() => {
    isDragging.current = false;
    setDragStart(null);
  }, []);

  return (
    <div className="calendar" onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp}>
      <div className="calendar-header">
        {DAY_NAMES.map((d) => (
          <div key={d} className="day-name">{d}</div>
        ))}
      </div>
      <div className="calendar-grid">
        {days.map(({ date, isCurrentMonth }, i) => {
          const dateStr = toDateString(date);
          const occupied = occupancyMap.get(dateStr) ?? 0;
          const color = getOccupancyColor(occupied, 10);
          const selected = isInRange(date, selection);
          const isToday = isSameDay(date, today);
          const isHighlighted = highlightedDates?.has(dateStr);

          const classes = [
            'day-cell',
            !isCurrentMonth && 'other-month',
            selected && 'selected',
            isToday && 'today',
            isHighlighted && 'highlighted',
          ].filter(Boolean).join(' ');

          return (
            <div
              key={i}
              className={classes}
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
