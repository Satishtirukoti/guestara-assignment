import { useMemo } from 'react';
import { getMonthDays, buildOccupancyMap } from '../utils/dateUtils';

export function useOccupancyMap(year, month, bookings) {
  return useMemo(() => {
    const days = getMonthDays(year, month);
    return buildOccupancyMap(days.map((d) => d.date), bookings);
  }, [year, month, bookings]);
}
