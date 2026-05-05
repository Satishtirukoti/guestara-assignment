import { useState, useEffect } from 'react';

/**
 * Custom hook to fetch bookings from public/bookings.json.
 * Handles loading, error, and data states.
 */
export function useBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('/bookings.json')
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load bookings (${res.status})`);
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

  return { bookings, loading, error };
}
