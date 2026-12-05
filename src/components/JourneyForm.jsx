import { useEffect, useState } from 'react';
import { createJourney } from '../api/journeys';
import { calcAvgSpeedKmh, calcSavings } from '../lib/calculations';

export default function JourneyForm({ userId, profile, onCreated }) {
  const [mode, setMode] = useState('bike');
  const [distance, setDistance] = useState('');
  const [duration, setDuration] = useState('');
  const [speed, setSpeed] = useState('');
  const [speedEdited, setSpeedEdited] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const distanceKm = Number(distance) || 0;
  const durationSeconds = Math.round(Number(duration) || 0);
  const previewSpeed = calcAvgSpeedKmh(distanceKm, durationSeconds);
  const savings = calcSavings(distanceKm, profile);

  // Keep the speed field in sync with distance/time until the user edits it.
  useEffect(() => {
    if (speedEdited) return;
    if (distanceKm > 0 && durationSeconds > 0) {
      setSpeed(String(previewSpeed));
    }
  }, [distanceKm, durationSeconds, previewSpeed, speedEdited]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);

    const avgSpeed = Number(speed);
    if (distanceKm <= 0) {
      setError('Enter a distance greater than 0.');
      return;
    }
    if (durationSeconds <= 0) {
      setError('Enter a time greater than 0 seconds.');
      return;
    }
    if (!Number.isFinite(avgSpeed) || avgSpeed <= 0) {
      setError('Enter an average speed greater than 0.');
      return;
    }

    setSaving(true);
    try {
      const journey = await createJourney({
        userId,
        mode,
        distanceKm,
        durationSeconds,
        avgSpeedKmh: avgSpeed,
        ...savings,
      });

      onCreated(journey);
      setDistance('');
      setDuration('');
      setSpeed('');
      setSpeedEdited(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <div className="grid">
        <div>
          <label htmlFor="mode">Mode</label>
          <select id="mode" value={mode} onChange={(event) => setMode(event.target.value)}>
            <option value="bike">Bike</option>
            <option value="ebike">E-bike</option>
            <option value="walk">Walk</option>
          </select>
        </div>

        <div>
          <label htmlFor="distance">Distance (km)</label>
          <input
            id="distance"
            type="number"
            min="0.001"
            step="0.001"
            inputMode="decimal"
            value={distance}
            onChange={(event) => setDistance(event.target.value)}
            placeholder="e.g. 12.5"
            required
          />
        </div>

        <div>
          <label htmlFor="duration">Time spent (seconds)</label>
          <input
            id="duration"
            type="number"
            min="1"
            step="1"
            inputMode="numeric"
            value={duration}
            onChange={(event) => setDuration(event.target.value)}
            placeholder="e.g. 3600"
            required
          />
        </div>

        <div>
          <label htmlFor="speed">Average speed (km/h)</label>
          <input
            id="speed"
            type="number"
            min="0.01"
            step="0.01"
            inputMode="decimal"
            value={speed}
            onChange={(event) => {
              setSpeed(event.target.value);
              setSpeedEdited(true);
            }}
            placeholder="auto-calculated"
            required
          />
        </div>
      </div>

      <p className="savings">
        Estimated savings: {savings.gasoline_saved_l} L fuel · {savings.co2_avoided_kg} kg CO₂ ·{' '}
        {savings.money_saved.toFixed(2)}
      </p>

      <button type="submit" disabled={saving}>
        {saving ? 'Saving…' : 'Add journey'}
      </button>

      {error && <p className="error">{error}</p>}
    </form>
  );
}
