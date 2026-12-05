import { formatDuration } from '../lib/calculations';

const MODE_LABELS = {
  bike: 'Bike',
  ebike: 'E-bike',
  walk: 'Walk',
};

export default function JourneyList({ journeys, loading }) {
  if (loading) return <p className="muted">Loading journeys…</p>;

  if (journeys.length === 0) {
    return <p className="muted">No journeys yet. Add one above.</p>;
  }

  return (
    <ul className="journey-list">
      {journeys.map((journey) => (
        <li key={journey.id} className="card journey-item">
          <div className="journey-main">
            <strong>{MODE_LABELS[journey.mode] ?? journey.mode}</strong>
            <span>{Number(journey.distance_km).toFixed(2)} km</span>
            <span>{formatDuration(journey.duration_seconds)}</span>
            <span>{Number(journey.avg_speed_kmh).toFixed(1)} km/h</span>
          </div>
          <span className="muted">
            Saved {Number(journey.gasoline_saved_l).toFixed(3)} L ·{' '}
            {Number(journey.co2_avoided_kg).toFixed(3)} kg CO₂ ·{' '}
            {Number(journey.money_saved).toFixed(2)}
          </span>
          <span className="muted">{new Date(journey.started_at).toLocaleString()}</span>
        </li>
      ))}
    </ul>
  );
}
