"use client";

import Link from "next/link";
import { formatDuration, useCykel } from "./app-context";
import { EmptyState, Icon, PeriodSelector } from "./components";

export default function HomePage() {
  const { period, setPeriod, periodRides, periodDistance, periodLabel, co2Avoided, rides, formatDistance } = useCykel();

  return (
    <>
      <section className="screen-intro">
        <p className="eyebrow">YOUR JOURNEYS, YOUR IMPACT</p>
        <h1>Move more.<br />Leave less behind.</h1>
        <p className="intro-copy">Every bike ride and walk is a better way to get there.</p>
      </section>

      <PeriodSelector value={period} onChange={setPeriod} />
      <section className="impact-hero">
        <div className="hero-title">
          <span className="hero-leaf"><Icon name="leaf" size={19} /></span>
          <div><p>YOUR IMPACT</p><span>{periodLabel}</span></div>
        </div>
        {periodRides.length === 0 ? (
          <div className="hero-empty">
            <span className="hero-dash">—</span>
            <div><strong>No journeys in this period</strong><p>Your distance and impact will show here after a recorded trip.</p></div>
          </div>
        ) : (
          <div className="hero-impact-values">
            <div><strong>{formatDistance(periodDistance)}</strong><span>cycled or walked</span></div>
            <div><strong>{periodRides.length}</strong><span>{periodRides.length === 1 ? "journey" : "journeys"}</span></div>
            <div><strong>{co2Avoided === null ? "—" : `${co2Avoided.toFixed(1)} kg`}</strong><span>CO₂ avoided{co2Avoided === null ? " · set assumptions" : ""}</span></div>
          </div>
        )}
        <Link className="button button-lime hero-button" href="/track">
          <Icon name="bike" size={18} />
          <span>Start a journey</span>
          <Icon name="arrow" size={17} />
        </Link>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div><p className="eyebrow">YOUR ACTIVITY</p><h2>Journey history</h2></div>
          {rides.length > 0 && <span className="section-count">{rides.length} {rides.length === 1 ? "trip" : "trips"}</span>}
        </div>
        {rides.length === 0 ? (
          <EmptyState
            icon="route"
            title="Your first trip starts here"
            description="Track a bike ride or walk to build your journey history."
            action={<Link className="text-button" href="/track">Go to tracking <Icon name="arrow" size={15} /></Link>}
          />
        ) : (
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
