"use client";

import Link from "next/link";
import { useCykel } from "../app-context";
import { EmptyState, Icon, PeriodSelector } from "../components";

export default function ImpactPage() {
  const {
    period,
    setPeriod,
    periodRides,
    periodDistance,
    periodLabel,
    formatDistance,
    hasAssumptions,
    litresSaved,
    co2Avoided,
    moneySaved,
  } = useCykel();

  return (
    <>
      <section className="screen-heading">
        <p className="eyebrow">THE DIFFERENCE YOU MAKE</p>
        <h1>Your impact</h1>
        <p>Estimated direct fuel savings from journeys recorded in this session.</p>
      </section>
      <PeriodSelector value={period} onChange={setPeriod} />
      {periodRides.length === 0 ? (
        <EmptyState
          icon="leaf"
          title={`No journeys ${period === "lifetime" ? "recorded yet" : `this ${period}`}`}
          description="Record a bike ride or walk first. Then add your vehicle and fuel assumptions in Profile to see estimates."
          action={<Link className="text-button" href="/track">Track your first journey <Icon name="arrow" size={15} /></Link>}
        />
      ) : (
        <>
          <div className="impact-total-panel">
            <span className="impact-total-icon"><Icon name="leaf" size={20} /></span>
            <div><span>Distance recorded · {periodLabel.toLowerCase()}</span><strong>{formatDistance(periodDistance)}</strong></div>
            <small>{periodRides.length} {periodRides.length === 1 ? "journey" : "journeys"}</small>
          </div>
          {hasAssumptions ? (
            <div className="impact-results">
              <div><span>Gasoline avoided</span><strong>{litresSaved?.toFixed(2)} L</strong></div>
              <div><span>CO₂ avoided</span><strong>{co2Avoided?.toFixed(2)} kg</strong></div>
              <div><span>Fuel cost avoided</span><strong>{moneySaved?.toFixed(2)}</strong></div>
            </div>
          ) : (
            <EmptyState
              icon="settings"
              title="Add your vehicle assumptions"
              description="Choose whether these journeys replaced car trips, then enter fuel economy, fuel price, and an emissions factor."
              action={<Link className="text-button" href="/profile">Set up estimates <Icon name="arrow" size={15} /></Link>}
            />
          )}
        </>
      )}
      <details className="method-note">
        <summary>How these estimates work</summary>
        <p>Fuel saved = replaced car distance × vehicle fuel economy ÷ 100. CO₂ avoided = fuel saved × emissions factor. Money saved = fuel saved × fuel price. These are estimates of direct fuel-related emissions only, not full lifecycle savings.</p>
      </details>
    </>
  );
}
