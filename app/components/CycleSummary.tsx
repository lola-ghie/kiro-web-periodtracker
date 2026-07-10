"use client";

import { Cycle } from "@/app/types";
import {
  calculateAverageCycleLength,
  predictNextPeriod,
} from "@/app/lib/cycle-utils";

interface CycleSummaryProps {
  cycles: Cycle[];
}

export default function CycleSummary({ cycles }: CycleSummaryProps) {
  const sorted = [...cycles].sort(
    (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
  );

  const averageCycleLength = calculateAverageCycleLength(sorted);
  const predictedNext = predictNextPeriod(sorted);
  const currentCycle = sorted.length > 0 ? sorted[sorted.length - 1] : null;

  // Calculate days since start of the most recent cycle
  let daysSinceCycleStart: number | null = null;
  if (currentCycle) {
    const startDate = new Date(currentCycle.startDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    startDate.setHours(0, 0, 0, 0);
    daysSinceCycleStart =
      Math.floor(
        (today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
      ) + 1;
  }

  if (cycles.length === 0) {
    return (
      <section
        aria-label="Cycle Summary"
        className="mt-4 p-4 rounded-xl border border-rose-100 dark:border-zinc-800 bg-white dark:bg-zinc-900"
      >
        <p className="text-sm text-zinc-500 dark:text-zinc-400 text-center">
          Start logging your period days to see cycle information here.
        </p>
      </section>
    );
  }

  return (
    <section
      aria-label="Cycle Summary"
      className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3"
    >
      {/* Current cycle day */}
      <article className="p-4 rounded-xl border border-rose-100 dark:border-zinc-800 bg-white dark:bg-zinc-900">
        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
          Cycle Day
        </p>
        <p className="mt-1 text-2xl font-bold text-rose-700 dark:text-rose-300">
          {daysSinceCycleStart !== null ? daysSinceCycleStart : "--"}
        </p>
      </article>

      {/* Average cycle length */}
      <article className="p-4 rounded-xl border border-rose-100 dark:border-zinc-800 bg-white dark:bg-zinc-900">
        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
          Average Cycle
        </p>
        <p className="mt-1 text-2xl font-bold text-rose-700 dark:text-rose-300">
          {averageCycleLength !== null ? `${averageCycleLength} days` : "--"}
        </p>
        {cycles.length < 2 && (
          <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">
            Log 2+ cycles to calculate
          </p>
        )}
      </article>

      {/* Predicted next period */}
      <article className="p-4 rounded-xl border border-rose-100 dark:border-zinc-800 bg-white dark:bg-zinc-900">
        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
          Next Period
        </p>
        <p className="mt-1 text-2xl font-bold text-rose-700 dark:text-rose-300">
          {predictedNext
            ? new Date(predictedNext + "T12:00:00").toLocaleDateString(
                undefined,
                {
                  month: "short",
                  day: "numeric",
                }
              )
            : "--"}
        </p>
        {!predictedNext && cycles.length >= 1 && (
          <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">
            Log 2+ cycles to predict
          </p>
        )}
      </article>
    </section>
  );
}
