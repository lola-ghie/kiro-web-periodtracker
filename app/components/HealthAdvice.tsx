"use client";

import {
  healthAdviceData,
  categoryLabels,
  categoryDescriptions,
  HealthAdviceEntry,
} from "@/app/lib/health-advice";

const categories = ["nutrition", "exercise", "pain-management", "when-to-see-doctor"] as const;

function AdviceCard({ entry }: { entry: HealthAdviceEntry }) {
  return (
    <article className="rounded-xl border border-rose-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 flex flex-col h-full hover:shadow-md transition-shadow">
      <h3 className="font-semibold text-zinc-800 dark:text-zinc-200 text-sm leading-tight">
        {entry.title}
      </h3>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 flex-1 leading-relaxed">
        {entry.content}
      </p>
      <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
        <a
          href={entry.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-medium text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 hover:underline transition-colors"
        >
          Source: {entry.sourceName} &rarr;
        </a>
        <span className="text-xs text-zinc-400 dark:text-zinc-500">
          Reviewed: {new Date(entry.lastReviewed).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
          })}
        </span>
      </div>
    </article>
  );
}

export default function HealthAdvice() {
  return (
    <section aria-label="Health Advice">
      <h1 className="text-2xl sm:text-3xl font-bold text-rose-700 dark:text-rose-300 mb-2">
        Health Advice
      </h1>
      <p className="text-zinc-600 dark:text-zinc-400 mb-6">
        Evidence-based health information from trusted medical organizations.
      </p>

      <div className="space-y-10">
        {categories.map((category) => {
          const entries = healthAdviceData.filter(
            (entry) => entry.category === category
          );

          return (
            <section key={category} aria-label={categoryLabels[category]}>
              <div className="mb-4">
                <h2 className="text-lg sm:text-xl font-bold text-zinc-800 dark:text-zinc-200">
                  {categoryLabels[category]}
                </h2>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
                  {categoryDescriptions[category]}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {entries.map((entry) => (
                  <AdviceCard key={entry.id} entry={entry} />
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <div className="mt-10 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 p-4">
        <p className="text-xs text-zinc-500 dark:text-zinc-400 text-center">
          All health information is sourced from trusted medical organizations (NHS, Mayo Clinic, ACOG, WHO).
          This content is for educational purposes only and is not a substitute for professional medical advice.
          Always consult a healthcare provider for personal medical concerns.
        </p>
      </div>
    </section>
  );
}
