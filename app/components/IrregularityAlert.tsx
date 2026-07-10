"use client";

import { Cycle } from "@/app/types";
import { detectIrregularities, Irregularity } from "@/app/lib/cycle-utils";

interface IrregularityAlertProps {
  cycles: Cycle[];
  onStartQuestionnaire: () => void;
}

const irregularityMessages: Record<Irregularity, string> = {
  cycle_too_short:
    "One or more of your cycles was shorter than 21 days, which may indicate a hormonal imbalance or other condition.",
  cycle_too_long:
    "One or more of your cycles was longer than 35 days. This could be related to stress, lifestyle changes, or a medical condition.",
  period_too_long:
    "Your period lasted longer than 7 days. Prolonged bleeding may warrant a check-up.",
  missed_period:
    "A gap of more than 45 days was detected between cycles, suggesting a missed period.",
  sudden_flow_change:
    "A significant change in flow intensity was detected between consecutive cycles.",
};

export default function IrregularityAlert({
  cycles,
  onStartQuestionnaire,
}: IrregularityAlertProps) {
  const irregularities = detectIrregularities(cycles);

  if (irregularities.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Irregularity alerts"
      className="mb-6 space-y-3"
    >
      {irregularities.map((irregularity) => (
        <article
          key={irregularity}
          className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-4"
        >
          <div className="flex items-start gap-3">
            <span
              className="mt-0.5 flex-shrink-0 text-amber-600 dark:text-amber-400"
              aria-hidden="true"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
            </span>
            <div className="flex-1">
              <h3 className="font-semibold text-amber-800 dark:text-amber-300 text-sm">
                {irregularity.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
              </h3>
              <p className="text-sm text-amber-700 dark:text-amber-400 mt-1">
                {irregularityMessages[irregularity]}
              </p>
            </div>
          </div>
        </article>
      ))}
      <div className="pt-2">
        <button
          onClick={onStartQuestionnaire}
          className="inline-flex items-center gap-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 text-sm font-medium transition-colors"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z"
              clipRule="evenodd"
            />
          </svg>
          Take Symptom Questionnaire
        </button>
      </div>
    </section>
  );
}
