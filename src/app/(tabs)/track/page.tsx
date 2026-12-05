"use client";

import { useCykel, formatDuration } from "../app-context";
import ClientLeafletMap from "../client-leaflet-map";
import { Icon } from "../components";

export default function TrackPage() {
  const {
    trackStatus,
    journeyMode,
    setJourneyMode,
    locationError,
    distanceKm,
    elapsedSeconds,
    routePoints,
    lastRide,
    unit,
    distanceInSelectedUnit,
    formatDistance,
    startJourney,
    pauseJourney,
    stopJourney,
    discardJourney,
  } = useCykel();

  const canResume = trackStatus === "paused" || (trackStatus === "error" && routePoints.length > 0);
  const averageSpeed = elapsedSeconds > 0 ? distanceKm / (elapsedSeconds / 3600) : 0;
  const pickerDisabled =
    trackStatus !== "idle" && trackStatus !== "complete" && routePoints.length > 0;

  return (
    <>
      <section className="screen-heading">
        <p className="eyebrow">GPS JOURNEY TRACKER</p>
        <h1>{trackStatus === "complete" ? "Journey complete" : journeyMode === "bike" ? "Track a bike ride" : "Track a walk"}</h1>
        <p>{trackStatus === "recording" ? "Your location is being recorded on this device." : "Start when you’re ready. Location access is requested only when you begin."}</p>
      </section>

      <div className="activity-picker" role="group" aria-label="Journey type">
        <button className={journeyMode === "bike" ? "selected" : ""} onClick={() => setJourneyMode("bike")} aria-pressed={journeyMode === "bike"} disabled={pickerDisabled}>
          <Icon name="bike" size={17} /> Bike
        </button>
        <button className={journeyMode === "walk" ? "selected" : ""} onClick={() => setJourneyMode("walk")} aria-pressed={journeyMode === "walk"} disabled={pickerDisabled}>
          <Icon name="walk" size={17} /> Walk
        </button>
      </div>

      <ClientLeafletMap coordinates={routePoints} />
      <div className={`track-status ${trackStatus}`} role="status" aria-live="polite">
        <span className="status-dot" />
        <span>{trackStatus === "recording" ? "Recording journey" : trackStatus === "locating" ? "Finding your location…" : trackStatus === "paused" ? "Journey paused" : trackStatus === "complete" ? "Journey saved in this session" : trackStatus === "error" ? "Location needs attention" : "Ready when you are"}</span>
        {trackStatus === "recording" && <span className="recording-time">{formatDuration(elapsedSeconds)}</span>}
      </div>

      {locationError && <p className="inline-error" role="alert">{locationError}</p>}

      <section className="track-metrics" aria-label="Current journey metrics">
        <div><span>Distance</span><strong>{formatDistance(distanceKm, 2)}</strong></div>
        <div><span>Moving time</span><strong>{formatDuration(elapsedSeconds)}</strong></div>
        <div><span>Avg. speed</span><strong>{averageSpeed > 0 ? `${distanceInSelectedUnit(averageSpeed).toFixed(1)} ${unit}/h` : `— ${unit}/h`}</strong></div>
      </section>

      {trackStatus === "complete" && lastRide && (
        <div className="success-panel" role="status">
          <span className="success-icon"><Icon name="check" size={18} /></span>
          <div><strong>Journey added to your history</strong><p>{formatDistance(lastRide.distanceKm)} · {formatDuration(lastRide.durationSeconds)}</p></div>
        </div>
      )}

      <div className="track-controls">
        {(trackStatus === "idle" || trackStatus === "complete") && (
          <button className="button button-primary full-button" onClick={trackStatus === "complete" ? discardJourney : startJourney}>
            <Icon name={journeyMode} size={19} />
            {trackStatus === "complete" ? "Track another journey" : `Start ${journeyMode === "bike" ? "bike ride" : "walk"}`}
          </button>
        )}
        {trackStatus === "locating" && (
          <button className="button button-primary full-button" disabled>
            <span className="loader" /> Finding your location
          </button>
        )}
        {trackStatus === "recording" && (
          <div className="control-pair">
            <button className="button button-outline" onClick={pauseJourney}><span className="pause-symbol" /> Pause</button>
            <button className="button button-stop" onClick={stopJourney}><span className="stop-symbol" /> End journey</button>
          </div>
        )}
        {(trackStatus === "paused" || trackStatus === "error") && (
          <div className="control-pair">
            <button className="button button-primary" onClick={startJourney}><Icon name={journeyMode} size={18} /> {canResume ? "Resume" : "Try again"}</button>
            <button className="button button-outline" onClick={discardJourney}><Icon name="close" size={17} /> Discard</button>
          </div>
        )}
      </div>
      <p className="fine-print">For a reliable GPS trace, keep this screen open while you ride.</p>
    </>
  );
}
