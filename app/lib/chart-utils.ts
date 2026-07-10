import { Cycle, CycleDay } from "@/app/types";

/**
 * Filter cycles to those within the specified number of months from today.
 */
export function filterCyclesByMonths(cycles: Cycle[], months: number): Cycle[] {
  const cutoffDate = new Date();
  cutoffDate.setMonth(cutoffDate.getMonth() - months);
  const cutoff = cutoffDate.toISOString().split("T")[0];

  return cycles.filter((cycle) => cycle.startDate >= cutoff);
}

/**
 * Get cycle length data for the line chart.
 * For each pair of consecutive cycles, calculate days between start dates.
 */
export function getCycleLengthData(
  cycles: Cycle[],
  months: number
): { labels: string[]; lengths: number[] } {
  const sorted = [...cycles]
    .sort(
      (a, b) =>
        new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
    );

  const filtered = filterCyclesByMonths(sorted, months);

  if (filtered.length < 2) {
    return { labels: [], lengths: [] };
  }

  const labels: string[] = [];
  const lengths: number[] = [];

  for (let i = 1; i < filtered.length; i++) {
    const startA = new Date(filtered[i - 1].startDate);
    const startB = new Date(filtered[i].startDate);
    const days = Math.round(
      (startB.getTime() - startA.getTime()) / (1000 * 60 * 60 * 24)
    );
    labels.push(
      startB.toLocaleDateString(undefined, { month: "short", day: "numeric" })
    );
    lengths.push(days);
  }

  return { labels, lengths };
}

/**
 * Get period duration data for the bar chart.
 * For each cycle, calculate days between startDate and endDate (+1).
 */
export function getPeriodDurationData(
  cycles: Cycle[],
  months: number
): { labels: string[]; durations: number[] } {
  const sorted = [...cycles]
    .sort(
      (a, b) =>
        new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
    );

  const filtered = filterCyclesByMonths(sorted, months);

  const labels: string[] = [];
  const durations: number[] = [];

  for (const cycle of filtered) {
    if (cycle.startDate && cycle.endDate) {
      const start = new Date(cycle.startDate);
      const end = new Date(cycle.endDate);
      const days =
        Math.round(
          (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
        ) + 1;
      labels.push(
        start.toLocaleDateString(undefined, { month: "short", day: "numeric" })
      );
      durations.push(days);
    }
  }

  return { labels, durations };
}

/**
 * Get symptom frequency data.
 * Count occurrence of each symptom across all CycleDay entries in the window.
 */
export function getSymptomFrequencyData(
  cycles: Cycle[],
  months: number
): { symptoms: string[]; counts: number[] } {
  const sorted = [...cycles]
    .sort(
      (a, b) =>
        new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
    );

  const filtered = filterCyclesByMonths(sorted, months);

  const frequencyMap: Record<string, number> = {};

  for (const cycle of filtered) {
    if (cycle.days) {
      for (const day of cycle.days) {
        if (day.symptoms) {
          for (const symptom of day.symptoms) {
            frequencyMap[symptom] = (frequencyMap[symptom] || 0) + 1;
          }
        }
      }
    }
  }

  // Sort by frequency descending
  const entries = Object.entries(frequencyMap).sort((a, b) => b[1] - a[1]);

  return {
    symptoms: entries.map(([symptom]) => symptom),
    counts: entries.map(([, count]) => count),
  };
}

/**
 * Get flow pattern data for the stacked bar chart.
 * For each cycle, count light/medium/heavy days.
 */
export function getFlowPatternData(
  cycles: Cycle[],
  months: number
): { labels: string[]; light: number[]; medium: number[]; heavy: number[] } {
  const sorted = [...cycles]
    .sort(
      (a, b) =>
        new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
    );

  const filtered = filterCyclesByMonths(sorted, months);

  const labels: string[] = [];
  const light: number[] = [];
  const medium: number[] = [];
  const heavy: number[] = [];

  for (const cycle of filtered) {
    const start = new Date(cycle.startDate);
    labels.push(
      start.toLocaleDateString(undefined, { month: "short", day: "numeric" })
    );

    let lightCount = 0;
    let mediumCount = 0;
    let heavyCount = 0;

    if (cycle.days) {
      for (const day of cycle.days) {
        if (day.flow === "light") lightCount++;
        else if (day.flow === "medium") mediumCount++;
        else if (day.flow === "heavy") heavyCount++;
      }
    }

    light.push(lightCount);
    medium.push(mediumCount);
    heavy.push(heavyCount);
  }

  return { labels, light, medium, heavy };
}

/**
 * Calculate summary statistics.
 */
export function getSummaryStats(
  cycles: Cycle[],
  months: number
): {
  avgCycleLength: number | null;
  avgPeriodDuration: number | null;
  mostCommonSymptom: string | null;
  totalCycles: number;
} {
  const sorted = [...cycles]
    .sort(
      (a, b) =>
        new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
    );

  const filtered = filterCyclesByMonths(sorted, months);

  // Average cycle length
  let avgCycleLength: number | null = null;
  if (filtered.length >= 2) {
    let total = 0;
    let count = 0;
    for (let i = 1; i < filtered.length; i++) {
      const startA = new Date(filtered[i - 1].startDate);
      const startB = new Date(filtered[i].startDate);
      const days = Math.round(
        (startB.getTime() - startA.getTime()) / (1000 * 60 * 60 * 24)
      );
      if (days > 0) {
        total += days;
        count++;
      }
    }
    if (count > 0) {
      avgCycleLength = Math.round(total / count);
    }
  }

  // Average period duration
  let avgPeriodDuration: number | null = null;
  const durations: number[] = [];
  for (const cycle of filtered) {
    if (cycle.startDate && cycle.endDate) {
      const start = new Date(cycle.startDate);
      const end = new Date(cycle.endDate);
      const days =
        Math.round(
          (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
        ) + 1;
      if (days > 0) {
        durations.push(days);
      }
    }
  }
  if (durations.length > 0) {
    avgPeriodDuration = Math.round(
      durations.reduce((sum, d) => sum + d, 0) / durations.length
    );
  }

  // Most common symptom
  const symptomData = getSymptomFrequencyData(cycles, months);
  const mostCommonSymptom =
    symptomData.symptoms.length > 0 ? symptomData.symptoms[0] : null;

  return {
    avgCycleLength,
    avgPeriodDuration,
    mostCommonSymptom,
    totalCycles: filtered.length,
  };
}
