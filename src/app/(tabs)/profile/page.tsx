"use client";

import { useCykel } from "../app-context";
import { Icon } from "../components";

export default function ProfilePage() {
  const {
    unit,
    setUnit,
    fuelEconomy,
    setFuelEconomy,
    fuelPrice,
    setFuelPrice,
    emissionsFactor,
    setEmissionsFactor,
    assumeCarReplacement,
    setAssumeCarReplacement,
  } = useCykel();

  return (
    <>
      <section className="screen-heading">
        <p className="eyebrow">YOUR PREFERENCES</p>
        <h1>Profile & settings</h1>
        <p>Set the units and assumptions used in your journey summaries.</p>
      </section>
      <section className="settings-section">
        <div className="settings-heading"><span className="settings-icon"><Icon name="settings" size={19} /></span><div><h2>Distance units</h2><p>Choose how distance and speed are shown.</p></div></div>
        <div className="unit-toggle" role="group" aria-label="Distance units">
          <button className={unit === "km" ? "selected" : ""} onClick={() => setUnit("km")} aria-pressed={unit === "km"}>Kilometres</button>
          <button className={unit === "mi" ? "selected" : ""} onClick={() => setUnit("mi")} aria-pressed={unit === "mi"}>Miles</button>
        </div>
      </section>
      <section className="settings-section">
        <div className="settings-heading"><span className="settings-icon"><Icon name="leaf" size={19} /></span><div><h2>Impact assumptions</h2><p>Estimates are off until you provide your own inputs.</p></div></div>
        <label className="checkbox-row"><input type="checkbox" checked={assumeCarReplacement} onChange={(event) => setAssumeCarReplacement(event.target.checked)} /><span>Assume every recorded kilometre replaced a car trip</span></label>
        <label className="field-label">Vehicle fuel economy <span>(L / 100 km)</span><input type="number" min="0" step="0.1" value={fuelEconomy} onChange={(event) => setFuelEconomy(event.target.value)} placeholder="e.g. 8.5" /></label>
        <label className="field-label">Fuel price <span>(per litre, in your currency)</span><input type="number" min="0" step="0.01" value={fuelPrice} onChange={(event) => setFuelPrice(event.target.value)} placeholder="e.g. 1.60" /></label>
        <label className="field-label">Gasoline emissions factor <span>(kg CO₂ / L)</span><input type="number" min="0" step="0.01" value={emissionsFactor} onChange={(event) => setEmissionsFactor(event.target.value)} placeholder="Enter your chosen factor" /></label>
        <p className="settings-disclaimer">These inputs stay in this page session. Estimates cover direct fuel emissions, not vehicle manufacturing or other lifecycle effects.</p>
      </section>
      <section className="settings-section">
        <div className="settings-heading"><span className="settings-icon"><Icon name="bike" size={19} /></span><div><h2>E-bike analytics</h2><p>Battery and energy readings aren’t connected in this preview.</p></div></div>
        <p className="settings-disclaimer">Connect an e-bike or battery data source to show charge level, energy use, and trip range here.</p>
      </section>
      <div className="session-note"><Icon name="clock" size={17} /><span>Frontend preview only. Account sign-in and saved preferences are not connected.</span></div>
    </>
  );
}
