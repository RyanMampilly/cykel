"use client";

import Link from "next/link";
import { formatDuration, useCykel } from "./app-context";
import { Icon, PeriodSelector } from "./components";
import { JourneySavingsChart } from "./journey-savings-chart";

export default function HomePage() {
  const {
    period,
    setPeriod,
    periodRides,
    periodLabel,
    fuelEconomy,
    hasAssumptions,
    rides,
    formatDistance,
  } = useCykel();

  return (
    <>
      <section className="screen-intro">
        <p className="eyebrow">YOUR JOURNEYS, YOUR IMPACT</p>
        <h1>Move more.<br />Leave less behind.</h1>
        <p className="intro-copy">Every bike ride and walk is a better way to get there.</p>
      </section>

      <PeriodSelector value={period} onChange={setPeriod} />

      <section className="gas-saved-card" aria-labelledby="gas-saved-title">
        <div className="gas-saved-copy">
          <p className="gas-saved-eyebrow">TOTAL FUEL SAVED</p>
          <h2 id="gas-saved-title">Gas saved</h2>
          <div className="gas-saved-amount"><strong>-</strong><span>L</span></div>
          <p className="gas-saved-caption">Litres of gasoline avoided through your journeys</p>
        </div>
      </section>

      <section className="journey-start-card">
        <div className="journey-start-glass">
          <div className="journey-start-message">
            <h2>Ready to ride?</h2>
            <p>Start a bike ride or walk and track your journey.</p>
          </div>
          <Link className="button button-lime journey-start-button" href="/track">
            <Icon name="bike" size={18} />
            <span>Start a journey</span>
            <Icon name="arrow" size={17} />
          </Link>
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div><p className="eyebrow">YOUR ACTIVITY</p><h2>Journey history</h2></div>
          {rides.length > 0 && <span className="section-count">{rides.length} {rides.length === 1 ? "trip" : "trips"}</span>}
        </div>
        <JourneySavingsChart
          rides={periodRides}
          period={period}
          periodLabel={periodLabel}
          fuelEconomy={fuelEconomy}
          hasAssumptions={hasAssumptions}
        />
        {rides.length > 0 && (
          <div className="journey-list">
            {rides.map((ride) => (
              <article className="journey-row" key={ride.id}>
                <span className="journey-type"><Icon name={ride.mode} size={18} /></span>
                <div className="journey-copy"><strong>{ride.mode === "bike" ? "Bike ride" : "Walk"}</strong><span>{new Date(ride.recordedAt).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</span></div>
                <div className="journey-result"><strong>{formatDistance(ride.distanceKm)}</strong><span>{formatDuration(ride.durationSeconds)}</span></div>
              </article>
            ))}
          </div>
        )}
      </section>

      <p className="privacy-note"><Icon name="pin" size={15} /> Location is used only while you track a journey.</p>
    </>
  );
}
