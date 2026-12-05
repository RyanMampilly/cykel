"use client";

import Link from "next/link";
import type { Period, Ride } from "./shared-types";

type DailySaving = {
  date: Date;
  litres: number;
};

type JourneySavingsChartProps = {
  rides: Ride[];
  period: Period;
  periodLabel: string;
  fuelEconomy: string;
  hasAssumptions: boolean;
};

const chartWidth = 360;
const chartHeight = 178;
const plotLeft = 42;
const plotRight = 350;
const plotTop = 12;
const plotBottom = 140;

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function dateKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

function dailySavings(rides: Ride[], period: Period, fuelEconomy: number): DailySaving[] {
  const today = startOfDay(new Date());
  let start: Date;

  if (period === "week") {
    start = new Date(today);
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  } else if (period === "month") {
    start = new Date(today.getFullYear(), today.getMonth(), 1);
  } else {
    const rideDates = rides
      .map((ride) => new Date(ride.recordedAt))
      .filter((date) => !Number.isNaN(date.getTime()))
      .map(startOfDay);

    if (rideDates.length === 0) return [];

    start = rideDates.reduce((earliest, date) =>
      date < earliest ? date : earliest,
    );
  }

  const days: DailySaving[] = [];
  for (const date = new Date(start); date <= today; date.setDate(date.getDate() + 1)) {
    days.push({ date: new Date(date), litres: 0 });
  }

  const dayIndexes = new Map(days.map((day, index) => [dateKey(day.date), index]));
  for (const ride of rides) {
    const date = new Date(ride.recordedAt);
    const index = Number.isNaN(date.getTime()) ? undefined : dayIndexes.get(dateKey(date));
    if (index !== undefined) {
      days[index].litres += (ride.distanceKm * fuelEconomy) / 100;
    }
  }

  return days;
}

function formatDay(date: Date, period: Period) {
  if (period === "week") {
    return date.toLocaleDateString(undefined, { weekday: "short" });
  }
  if (period === "month") return String(date.getDate());
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function JourneySavingsChart({
  rides,
  period,
  periodLabel,
  fuelEconomy,
  hasAssumptions,
}: JourneySavingsChartProps) {
  const dailyData =
    hasAssumptions && rides.length > 0
      ? dailySavings(rides, period, Number(fuelEconomy))
      : [];

  const noRides = rides.length === 0;
  const needsAssumptions = !noRides && !hasAssumptions;
  const noDailyData = !noRides && hasAssumptions && dailyData.length === 0;

  if (noRides || needsAssumptions || noDailyData) {
    return (
      <section className="journey-savings-chart" aria-labelledby="journey-savings-title">
        <div className="journey-savings-heading">
          <div>
            <h3 id="journey-savings-title">Daily fuel saved</h3>
            <span>{periodLabel}</span>
          </div>
          <span className="journey-savings-unit">Litres (L)</span>
        </div>
        <div className="journey-savings-empty">
          <strong>
            {noRides
              ? "No journeys in this period"
              : needsAssumptions
                ? "Fuel estimates need your assumptions"
                : "No daily history available"}
          </strong>
          <p>
            {noRides
              ? "Record a bike ride or walk to see daily fuel savings here."
              : needsAssumptions
                ? "Complete your fuel assumptions in Profile to estimate litres saved per day."
                : "Record journeys with valid dates to chart daily fuel savings."}
          </p>
          {!noDailyData && (
            <Link className="journey-savings-link" href={noRides ? "/track" : "/profile"}>
              {noRides ? "Start a journey" : "Update assumptions"}
            </Link>
          )}
        </div>
      </section>
    );
  }

  const maxLitres = dailyData.reduce((maximum, day) => Math.max(maximum, day.litres), 0);
  const scaleMax = Math.max(0.5, Math.ceil(maxLitres * 2) / 2);
  const plotWidth = plotRight - plotLeft;
  const plotHeight = plotBottom - plotTop;
  const points = dailyData.map((day, index) => ({
    x:
      dailyData.length === 1
        ? plotLeft + plotWidth / 2
        : plotLeft + (index / (dailyData.length - 1)) * plotWidth,
    y: plotBottom - (day.litres / scaleMax) * plotHeight,
    day,
  }));
  const linePath = points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${plotBottom} L ${points[0].x} ${plotBottom} Z`;
  const labelCount = Math.min(dailyData.length, period === "week" ? 7 : 5);
  const labelIndexes = Array.from({ length: labelCount }, (_, index) =>
    labelCount === 1
      ? 0
      : Math.round((index / (labelCount - 1)) * (dailyData.length - 1)),
  );
  const tickValues = [0, scaleMax / 2, scaleMax];

  return (
    <figure className="journey-savings-chart" aria-labelledby="journey-savings-title">
      <figcaption className="journey-savings-heading">
        <div>
          <h3 id="journey-savings-title">Daily fuel saved</h3>
          <span>{periodLabel}</span>
        </div>
        <span className="journey-savings-unit">Litres (L)</span>
      </figcaption>
      <svg
        className="journey-savings-plot"
        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
        role="img"
        aria-label={`Estimated litres of fuel saved per day for ${periodLabel.toLowerCase()}.`}
      >
        {tickValues.map((value) => {
          const y = plotBottom - (value / scaleMax) * plotHeight;
          return (
            <g key={value}>
              <line className="journey-savings-grid" x1={plotLeft} x2={plotRight} y1={y} y2={y} />
              <text className="journey-savings-axis" x={plotLeft - 7} y={y + 3} textAnchor="end">
                {value.toFixed(scaleMax < 1 ? 2 : 1)}
              </text>
            </g>
          );
        })}
        <path className="journey-savings-area" d={areaPath} />
        <path className="journey-savings-line" d={linePath} />
        {points.map((point) => (
          <circle
            className="journey-savings-point"
            cx={point.x}
            cy={point.y}
            key={dateKey(point.day.date)}
            r="2.5"
          />
        ))}
        {labelIndexes.map((index) => (
          <text
            className="journey-savings-axis"
            key={index}
            x={points[index].x}
            y={chartHeight - 8}
            textAnchor="middle"
          >
            {formatDay(points[index].day.date, period)}
          </text>
        ))}
      </svg>
      <p className="journey-savings-x-label">Days</p>
      <p className="journey-savings-note">Estimated assuming each journey replaced a car trip.</p>
    </figure>
  );
}
