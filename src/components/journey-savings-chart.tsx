import Svg, { Circle, G, Line, Path, Text as SvgText } from "react-native-svg";
import { StyleSheet, View } from "react-native";
import type { Period, Ride } from "@/types";
import { AppText } from "@/components/ui";
import { colors, fonts } from "@/theme";

type DailySaving = { date: Date; litres: number };

const chartWidth = 360;
const chartHeight = 178;
const plotLeft = 42;
const plotRight = 350;
const plotTop = 13;
const plotBottom = 140;

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function dateKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

function buildDailySavings(rides: Ride[], period: Period, fuelEconomy: number) {
  const today = startOfDay(new Date());
  let firstDay: Date;

  if (period === "week") {
    firstDay = new Date(today);
    firstDay.setDate(firstDay.getDate() - ((firstDay.getDay() + 6) % 7));
  } else if (period === "month") {
    firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
  } else {
    const rideDays = rides
      .map((ride) => new Date(ride.recordedAt))
      .filter((date) => !Number.isNaN(date.getTime()))
      .map(startOfDay);
    if (rideDays.length === 0) return [];
    firstDay = rideDays.reduce((earliest, date) => (date < earliest ? date : earliest));
  }

  const days: DailySaving[] = [];
  for (const date = new Date(firstDay); date <= today; date.setDate(date.getDate() + 1)) {
    days.push({ date: new Date(date), litres: 0 });
  }
  const dayIndexes = new Map(days.map((day, index) => [dateKey(day.date), index]));

  for (const ride of rides) {
    const recordedDate = new Date(ride.recordedAt);
    if (Number.isNaN(recordedDate.getTime())) continue;
    const index = dayIndexes.get(dateKey(recordedDate));
    if (index !== undefined) {
      days[index].litres += (ride.distanceKm * fuelEconomy) / 100;
    }
  }
  return days;
}

function formatDay(date: Date, period: Period) {
  if (period === "week") return date.toLocaleDateString(undefined, { weekday: "short" });
  if (period === "month") return String(date.getDate());
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function JourneySavingsChart({
  rides,
  period,
  periodLabel,
  fuelEconomy,
  hasAssumptions,
}: {
  rides: Ride[];
  period: Period;
  periodLabel: string;
  fuelEconomy: string;
  hasAssumptions: boolean;
}) {
  const dailyData =
    hasAssumptions && rides.length > 0
      ? buildDailySavings(rides, period, Number(fuelEconomy))
      : [];

  if (rides.length === 0 || !hasAssumptions || dailyData.length === 0) {
    const noRides = rides.length === 0;
    const needsAssumptions = !noRides && !hasAssumptions;
    return (
      <View style={styles.card}>
        <View style={styles.heading}>
          <View>
            <AppText style={styles.title}>Daily fuel saved</AppText>
            <AppText style={styles.period}>{periodLabel}</AppText>
          </View>
          <AppText style={styles.unit}>Litres (L)</AppText>
        </View>
        <View style={styles.empty}>
          <AppText style={styles.emptyTitle}>
            {noRides
              ? "No journeys in this period"
              : needsAssumptions
                ? "Fuel estimates need your assumptions"
                : "No daily history available"}
          </AppText>
          <AppText style={styles.emptyCopy}>
            {noRides
              ? "Record a bike ride or walk to see daily fuel savings here."
              : needsAssumptions
                ? "Complete your fuel assumptions in Profile to estimate litres saved per day."
                : "Record journeys with valid dates to chart daily fuel savings."}
          </AppText>
        </View>
      </View>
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
  const ticks = [0, scaleMax / 2, scaleMax];

  return (
    <View
      style={styles.card}
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Estimated litres of fuel saved per day for ${periodLabel.toLowerCase()}.`}
    >
      <View style={styles.heading}>
        <View>
          <AppText style={styles.title}>Daily fuel saved</AppText>
          <AppText style={styles.period}>{periodLabel}</AppText>
        </View>
        <AppText style={styles.unit}>Litres (L)</AppText>
      </View>
      <Svg width="100%" height={chartHeight} viewBox={`0 0 ${chartWidth} ${chartHeight}`}>
        {ticks.map((value) => {
          const y = plotBottom - (value / scaleMax) * plotHeight;
          return (
            <G key={value}>
              <Line x1={plotLeft} x2={plotRight} y1={y} y2={y} stroke="#ffffff20" strokeWidth="1" />
              <SvgText
                x={plotLeft - 7}
                y={y + 3}
                fill={colors.muted}
                fontFamily={fonts.regular}
                fontSize="8"
                textAnchor="end"
              >
                {value.toFixed(scaleMax < 1 ? 2 : 1)}
              </SvgText>
            </G>
          );
        })}
        <Path d={areaPath} fill={colors.lime} fillOpacity={0.14} />
        <Path
          d={linePath}
          fill="none"
          stroke={colors.lime}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {points.map((point) => (
          <Circle
            key={dateKey(point.day.date)}
            cx={point.x}
            cy={point.y}
            r="2.5"
            fill={colors.lime}
            stroke={colors.forest}
            strokeWidth="1.5"
          />
        ))}
        {labelIndexes.map((index) => (
          <SvgText
            key={index}
            x={points[index].x}
            y={chartHeight - 8}
            fill={colors.muted}
            fontFamily={fonts.regular}
            fontSize="8"
            textAnchor="middle"
          >
            {formatDay(points[index].day.date, period)}
          </SvgText>
        ))}
      </Svg>
      <AppText style={styles.xLabel}>Days</AppText>
      <AppText style={styles.note}>Estimated assuming each journey replaced a car trip.</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 13,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 13,
    backgroundColor: "rgba(11,47,27,0.65)",
  },
  heading: {
    marginBottom: 4,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  title: { fontFamily: fonts.bold, fontSize: 12 },
  period: { marginTop: 2, color: colors.muted, fontSize: 9 },
  unit: { color: colors.lime, fontFamily: fonts.bold, fontSize: 9 },
  empty: { minHeight: 116, justifyContent: "center", gap: 5 },
  emptyTitle: { fontFamily: fonts.bold, fontSize: 11 },
  emptyCopy: { maxWidth: 290, color: colors.muted, fontSize: 10, lineHeight: 15 },
  xLabel: { marginTop: -4, color: colors.muted, fontSize: 8, textAlign: "center" },
  note: { marginTop: 5, color: colors.quiet, fontSize: 8, textAlign: "center" },
});
