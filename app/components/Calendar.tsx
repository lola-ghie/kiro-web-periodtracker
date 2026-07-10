"use client";

import { useState, useEffect, useCallback } from "react";
import { AppData, Cycle, CycleDay } from "@/app/types";
import { loadData, saveData } from "@/app/lib/storage";
import {
  predictNextPeriod,
  calculateAverageCycleLength,
} from "@/app/lib/cycle-utils";
import DayModal from "@/app/components/DayModal";
import CycleSummary from "@/app/components/CycleSummary";

const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

function formatDateString(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/**
 * Given a flat list of CycleDays, organize them into Cycles.
 * A new cycle starts when there is a gap of 2+ days without period logging.
 * If existingCycles are provided, reuse IDs from cycles whose date ranges
 * overlap with the newly computed cycles to maintain ID stability.
 */
function organizeDaysIntoCycles(
  days: CycleDay[],
  existingCycles: Cycle[] = []
): Cycle[] {
  if (days.length === 0) return [];

  const sorted = [...days].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  const rawCycles: { startDate: string; endDate: string; days: CycleDay[] }[] =
    [];
  let currentDays: CycleDay[] = [sorted[0]];

  for (let i = 1; i < sorted.length; i++) {
    const prevDate = new Date(sorted[i - 1].date);
    const currDate = new Date(sorted[i].date);
    const diffDays = Math.round(
      (currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diffDays > 2) {
      // Start a new cycle
      rawCycles.push({
        startDate: currentDays[0].date,
        endDate: currentDays[currentDays.length - 1].date,
        days: currentDays,
      });
      currentDays = [sorted[i]];
    } else {
      currentDays.push(sorted[i]);
    }
  }

  // Push the last cycle
  rawCycles.push({
    startDate: currentDays[0].date,
    endDate: currentDays[currentDays.length - 1].date,
    days: currentDays,
  });

  // Match reconstructed cycles to existing ones by date overlap.
  // If a new cycle's start date falls within an existing cycle's date range
  // (or vice versa), reuse the existing cycle's ID.
  const cycles: Cycle[] = rawCycles.map((raw) => {
    const rawStart = new Date(raw.startDate).getTime();
    const rawEnd = new Date(raw.endDate).getTime();

    const match = existingCycles.find((existing) => {
      const exStart = new Date(existing.startDate).getTime();
      const exEnd = new Date(existing.endDate).getTime();
      // Overlap: the ranges intersect
      return rawStart <= exEnd && rawEnd >= exStart;
    });

    return {
      id: match ? match.id : crypto.randomUUID(),
      startDate: raw.startDate,
      endDate: raw.endDate,
      days: raw.days,
    };
  });

  return cycles;
}

export default function Calendar() {
  const today = new Date();
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [appData, setAppData] = useState<AppData | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  // Load data from localStorage on mount
  useEffect(() => {
    setAppData(loadData());
  }, []);

  // Build a map of all logged days for quick lookup
  const dayMap = new Map<string, CycleDay>();
  if (appData) {
    for (const cycle of appData.cycles) {
      for (const day of cycle.days) {
        dayMap.set(day.date, day);
      }
    }
  }

  // Get predicted period dates
  const predictedDates = new Set<string>();
  if (appData && appData.cycles.length >= 2) {
    const predictedStart = predictNextPeriod(appData.cycles);
    if (predictedStart) {
      const avgLength = calculateAverageCycleLength(appData.cycles);
      // Estimate period duration as average of past period durations
      let avgDuration = 5;
      if (appData.cycles.length > 0) {
        const durations = appData.cycles.map((c) => c.days.length);
        avgDuration = Math.round(
          durations.reduce((a, b) => a + b, 0) / durations.length
        );
      }

      for (let i = 0; i < avgDuration; i++) {
        const d = new Date(predictedStart + "T12:00:00");
        d.setDate(d.getDate() + i);
        predictedDates.add(d.toISOString().split("T")[0]);
      }

      // Also generate predictions for subsequent months if avgLength is known
      if (avgLength) {
        const startD = new Date(predictedStart + "T12:00:00");
        for (let cycle = 1; cycle <= 3; cycle++) {
          const nextStart = new Date(startD);
          nextStart.setDate(nextStart.getDate() + avgLength * cycle);
          for (let i = 0; i < avgDuration; i++) {
            const d = new Date(nextStart);
            d.setDate(d.getDate() + i);
            predictedDates.add(d.toISOString().split("T")[0]);
          }
        }
      }
    }
  }

  const goToPrevMonth = useCallback(() => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  }, [currentMonth]);

  const goToNextMonth = useCallback(() => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  }, [currentMonth]);

  const goToToday = useCallback(() => {
    const now = new Date();
    setCurrentYear(now.getFullYear());
    setCurrentMonth(now.getMonth());
  }, []);

  function handleDaySave(day: CycleDay) {
    if (!appData) return;

    // Collect all days, update/add the new one
    const allDays: CycleDay[] = [];
    for (const cycle of appData.cycles) {
      for (const d of cycle.days) {
        if (d.date !== day.date) {
          allDays.push(d);
        }
      }
    }
    allDays.push(day);

    // Re-organize into cycles, preserving existing IDs where possible
    const newCycles = organizeDaysIntoCycles(allDays, appData.cycles);
    const newData: AppData = {
      ...appData,
      cycles: newCycles,
      settings: {
        ...appData.settings,
        averageCycleLength:
          calculateAverageCycleLength(newCycles) ??
          appData.settings.averageCycleLength,
      },
    };

    setAppData(newData);
    saveData(newData);
    setSelectedDate(null);
  }

  function handleDayDelete(date: string) {
    if (!appData) return;

    // Collect all days except the deleted one
    const allDays: CycleDay[] = [];
    for (const cycle of appData.cycles) {
      for (const d of cycle.days) {
        if (d.date !== date) {
          allDays.push(d);
        }
      }
    }

    // Re-organize into cycles, preserving existing IDs where possible
    const newCycles = organizeDaysIntoCycles(allDays, appData.cycles);
    const newData: AppData = {
      ...appData,
      cycles: newCycles,
      settings: {
        ...appData.settings,
        averageCycleLength:
          calculateAverageCycleLength(newCycles) ??
          appData.settings.averageCycleLength,
      },
    };

    setAppData(newData);
    saveData(newData);
    setSelectedDate(null);
  }

  // Render calendar grid
  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth);
  const todayStr = formatDateString(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const monthName = new Date(currentYear, currentMonth).toLocaleDateString(
    undefined,
    { month: "long", year: "numeric" }
  );

  // Build calendar cells
  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) {
    cells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(d);
  }

  if (!appData) {
    return (
      <section aria-label="Calendar" className="animate-pulse">
        <div className="h-8 w-48 bg-zinc-200 dark:bg-zinc-800 rounded mb-4" />
        <div className="h-96 bg-zinc-100 dark:bg-zinc-900 rounded-2xl" />
      </section>
    );
  }

  return (
    <section aria-label="Calendar">
      <h1 className="text-2xl sm:text-3xl font-bold text-rose-700 dark:text-rose-300 mb-4">
        Cycle Calendar
      </h1>
      <p className="text-zinc-600 dark:text-zinc-400 mb-4">
        Track your period days, flow intensity, and symptoms. Log at least 2
        cycles to unlock predictions.
      </p>

      {/* Calendar card */}
      <article className="rounded-2xl border border-rose-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
        {/* Month navigation */}
        <header className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-rose-50 dark:border-zinc-800">
          <button
            onClick={goToPrevMonth}
            className="p-2 rounded-lg text-zinc-600 hover:bg-rose-50 hover:text-rose-600 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-rose-300 transition-colors"
            aria-label="Previous month"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
                clipRule="evenodd"
              />
            </svg>
          </button>

          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold text-zinc-800 dark:text-zinc-200">
              {monthName}
            </h2>
            <button
              onClick={goToToday}
              className="px-2 py-1 text-xs font-medium rounded bg-rose-50 text-rose-600 hover:bg-rose-100 dark:bg-rose-900/20 dark:text-rose-400 dark:hover:bg-rose-900/40 transition-colors"
            >
              Today
            </button>
          </div>

          <button
            onClick={goToNextMonth}
            className="p-2 rounded-lg text-zinc-600 hover:bg-rose-50 hover:text-rose-600 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-rose-300 transition-colors"
            aria-label="Next month"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </header>

        {/* Day headers */}
        <div className="grid grid-cols-7 border-b border-rose-50 dark:border-zinc-800">
          {DAYS_OF_WEEK.map((day) => (
            <div
              key={day}
              className="py-2 text-center text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7">
          {cells.map((dayNum, index) => {
            if (dayNum === null) {
              return (
                <div
                  key={`empty-${index}`}
                  className="aspect-square sm:aspect-auto sm:min-h-[4rem] border-b border-r border-rose-50/50 dark:border-zinc-800/50"
                />
              );
            }

            const dateStr = formatDateString(
              currentYear,
              currentMonth,
              dayNum
            );
            const cycleDay = dayMap.get(dateStr);
            const isPredicted = predictedDates.has(dateStr);
            const isToday = dateStr === todayStr;

            // Determine day styling
            let dayBgClass = "";
            let dayBorderClass = "";
            let dayTextClass = "text-zinc-700 dark:text-zinc-300";

            if (cycleDay) {
              switch (cycleDay.flow) {
                case "light":
                  dayBgClass = "bg-rose-100 dark:bg-rose-900/30";
                  dayTextClass = "text-rose-700 dark:text-rose-300";
                  break;
                case "medium":
                  dayBgClass = "bg-rose-200 dark:bg-rose-900/50";
                  dayTextClass = "text-rose-800 dark:text-rose-200";
                  break;
                case "heavy":
                  dayBgClass = "bg-rose-300 dark:bg-rose-800/70";
                  dayTextClass = "text-rose-900 dark:text-rose-100";
                  break;
              }
            } else if (isPredicted) {
              dayBorderClass = "border-2 border-dashed border-rose-300 dark:border-rose-700";
              dayBgClass = "bg-rose-50/50 dark:bg-rose-900/10";
              dayTextClass = "text-rose-500 dark:text-rose-400";
            }

            return (
              <button
                key={dateStr}
                onClick={() => setSelectedDate(dateStr)}
                className={`relative aspect-square sm:aspect-auto sm:min-h-[4rem] flex flex-col items-center justify-center gap-0.5 border-b border-r border-rose-50/50 dark:border-zinc-800/50 hover:bg-rose-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer ${dayBgClass} ${dayBorderClass}`}
                aria-label={`${dateStr}${cycleDay ? `, period day, ${cycleDay.flow} flow` : ""}${isPredicted ? ", predicted period" : ""}`}
              >
                <span
                  className={`text-sm sm:text-base font-medium ${dayTextClass} ${
                    isToday
                      ? "w-7 h-7 flex items-center justify-center rounded-full ring-2 ring-rose-500 dark:ring-rose-400"
                      : ""
                  }`}
                >
                  {dayNum}
                </span>
                {/* Flow indicator dot */}
                {cycleDay && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      cycleDay.flow === "light"
                        ? "bg-rose-400"
                        : cycleDay.flow === "medium"
                        ? "bg-rose-500"
                        : "bg-rose-700"
                    }`}
                    aria-hidden="true"
                  />
                )}
                {/* Prediction indicator */}
                {isPredicted && !cycleDay && (
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-rose-300 dark:bg-rose-600 opacity-60"
                    aria-hidden="true"
                  />
                )}
                {/* Symptom indicator */}
                {cycleDay && cycleDay.symptoms.length > 0 && (
                  <span
                    className="absolute top-1 right-1 w-2 h-2 rounded-full bg-purple-400 dark:bg-purple-500"
                    aria-hidden="true"
                    title={`Symptoms: ${cycleDay.symptoms.join(", ")}`}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <footer className="px-4 sm:px-6 py-3 border-t border-rose-50 dark:border-zinc-800 flex flex-wrap gap-x-4 gap-y-2 text-xs text-zinc-500 dark:text-zinc-400">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-rose-100 dark:bg-rose-900/30 border border-rose-200 dark:border-rose-800" />
            Light
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-rose-200 dark:bg-rose-900/50 border border-rose-300 dark:border-rose-700" />
            Medium
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-rose-300 dark:bg-rose-800/70 border border-rose-400 dark:border-rose-600" />
            Heavy
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded border-2 border-dashed border-rose-300 dark:border-rose-700 bg-rose-50/50 dark:bg-rose-900/10" />
            Predicted
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-purple-400 dark:bg-purple-500" />
            Symptoms
          </span>
        </footer>
      </article>

      {/* Cycle Summary */}
      <CycleSummary cycles={appData.cycles} />

      {/* Day Modal */}
      {selectedDate && (
        <DayModal
          date={selectedDate}
          existingDay={dayMap.get(selectedDate) ?? null}
          onSave={handleDaySave}
          onDelete={handleDayDelete}
          onClose={() => setSelectedDate(null)}
        />
      )}
    </section>
  );
}
