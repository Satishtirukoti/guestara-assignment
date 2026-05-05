import { useMemo } from 'react';
import { getMonthDays, buildOccupancyMap } from '../utils/dateUtils';

/**
 * Pre-computes occupancy for all 42 visible calendar cells.
 * Memoized so Calendar and StatsStrip share the same computation.
 */
export function useOccupancyMap(year, month, bookings) {
  return useMemo(() => {
    const days = getMonthDays(year, month);
    return buildOccupancyMap(days.map((d) => d.date), bookings);
  }, [year, month, bookings]);
}
