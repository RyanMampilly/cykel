"use client";

import { useState, type FormEvent } from "react";
import { EmptyState, Icon } from "../components";

export default function RoutesPage() {
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [routeError, setRouteError] = useState("");

  function handleRouteSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setRouteError(
      "Route search is unavailable in this frontend. Connect a cycling directions service to show verified bike-friendly routes.",
    );
  }

  return (
    <>
      <section className="screen-heading">
        <p className="eyebrow">PLAN A GREENER TRIP</p>
        <h1>Explore routes</h1>
        <p>Find a calmer way through your city.</p>
      </section>
      <form className="route-form" onSubmit={handleRouteSearch}>
        <label>
          <span>Starting point</span>
          <span className="input-wrap"><Icon name="pin" size={18} /><input value={origin} onChange={(event) => setOrigin(event.target.value)} placeholder="Enter a starting location" required /></span>
        </label>
        <span className="route-connector" aria-hidden="true" />
        <label>
          <span>Destination</span>
          <span className="input-wrap"><Icon name="pin" size={18} /><input value={destination} onChange={(event) => setDestination(event.target.value)} placeholder="Where are you headed?" required /></span>
        </label>
        <button className="button button-primary full-button" type="submit"><Icon name="route" size={18} /> Find a bike route</button>
      </form>
      {routeError ? (
        <div className="route-unavailable" role="alert"><span className="warning-mark">!</span><div><strong>Route service not connected</strong><p>{routeError}</p></div></div>
      ) : (
        <EmptyState
          icon="route"
          title="Bike-friendly routes, coming up"
          description="Connect a cycling directions provider to display bike lanes, paths, and green-space options here."
        />
      )}
      <p className="fine-print">A route provider is required for live directions and bike-lane data.</p>
    </>
  );
}
