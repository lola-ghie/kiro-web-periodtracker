import { Cycle } from "@/app/types";

/**
 * Calculate the number of days between two date strings (YYYY-MM-DD).
 */
function daysBetween(dateA: string, dateB: string): number {
  const a = new Date(dateA);
  const b = new Date(dateB);
  return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}

/**
 * Get the cycle length between two consecutive cycles
 * (from start of one cycle to start of the next).
 */
export function getCycleLength(cycle1: Cycle, cycle2: Cycle): number {
  return daysBetween(cycle1.startDate, cycle2.startDate);
}

/**
 * Calculate the average cycle length from an array of cycles.
 * Cycles should be sorted by startDate ascending.
 * Returns null if fewer than 2 cycles exist.
 */
export function calculateAverageCycleLength(cycles: Cycle[]): number | null {
  if (cycles.length < 2) {
    return null;
  }

  const sorted = [...cycles].sort(
    (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
  );

  let totalLength = 0;
  let count = 0;

  for (let i = 1; i < sorted.length; i++) {
    const length = getCycleLength(sorted[i - 1], sorted[i]);
    if (length > 0) {
      totalLength += length;
      count++;
    }
  }

  if (count === 0) {
    return null;
  }

  return Math.round(totalLength / count);
}

/**
 * Predict the next period start date based on cycle history.
 * Returns null if prediction cannot be made (fewer than 2 cycles).
 */
export function predictNextPeriod(cycles: Cycle[]): string | null {
  const avgLength = calculateAverageCycleLength(cycles);
  if (avgLength === null || cycles.length === 0) {
    return null;
  }

  const sorted = [...cycles].sort(
    (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
  );

  const lastCycle = sorted[sorted.length - 1];
  const lastStart = new Date(lastCycle.startDate);
  const predictedDate = new Date(lastStart);
  predictedDate.setDate(predictedDate.getDate() + avgLength);

  return predictedDate.toISOString().split("T")[0];
}

export type Irregularity =
  | "cycle_too_short"
  | "cycle_too_long"
  | "period_too_long"
  | "missed_period"
  | "sudden_flow_change";

/**
 * Detect irregularities in cycle data.
 * Flags:
 * - Cycles shorter than 21 days
 * - Cycles longer than 35 days
 * - Period duration longer than 7 days
 * - Missed periods (cycle gap > 45 days)
 * - Sudden flow intensity changes (going from mostly light to mostly heavy or vice versa)
 */
export function detectIrregularities(cycles: Cycle[]): Irregularity[] {
  const irregularities: Set<Irregularity> = new Set();

  if (cycles.length === 0) {
    return [];
  }

  const sorted = [...cycles].sort(
    (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
  );

  // Check cycle lengths between consecutive cycles
  for (let i = 1; i < sorted.length; i++) {
    const length = getCycleLength(sorted[i - 1], sorted[i]);

    if (length < 21) {
      irregularities.add("cycle_too_short");
    }
    if (length > 35) {
      irregularities.add("cycle_too_long");
    }
    if (length > 45) {
      irregularities.add("missed_period");
    }
  }

  // Check period durations
  for (const cycle of sorted) {
    if (cycle.startDate && cycle.endDate) {
      const duration = daysBetween(cycle.startDate, cycle.endDate) + 1;
      if (duration > 7) {
        irregularities.add("period_too_long");
      }
    }
  }

  // Check for sudden flow changes between consecutive cycles
  if (sorted.length >= 2) {
    for (let i = 1; i < sorted.length; i++) {
      const prevAvgFlow = getAverageFlowScore(sorted[i - 1]);
      const currAvgFlow = getAverageFlowScore(sorted[i]);

      if (prevAvgFlow !== null && currAvgFlow !== null) {
        if (Math.abs(prevAvgFlow - currAvgFlow) >= 1.5) {
          irregularities.add("sudden_flow_change");
        }
      }
    }
  }

  return Array.from(irregularities);
}

/**
 * Get the average flow intensity score for a cycle.
 * light=1, medium=2, heavy=3
 */
function getAverageFlowScore(cycle: Cycle): number | null {
  if (!cycle.days || cycle.days.length === 0) {
    return null;
  }

  const flowMap: Record<string, number> = {
    light: 1,
    medium: 2,
    heavy: 3,
  };

  let total = 0;
  let count = 0;

  for (const day of cycle.days) {
    if (day.flow && flowMap[day.flow] !== undefined) {
      total += flowMap[day.flow];
      count++;
    }
  }

  if (count === 0) {
    return null;
  }

  return total / count;
}
