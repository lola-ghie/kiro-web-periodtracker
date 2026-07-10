"use client";

import { useState, useEffect } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";
import { Line, Bar, Doughnut } from "react-chartjs-2";
import { loadData } from "@/app/lib/storage";
import { Cycle } from "@/app/types";
import {
  getCycleLengthData,
  getPeriodDurationData,
  getSymptomFrequencyData,
  getFlowPatternData,
  getSummaryStats,
} from "@/app/lib/chart-utils";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

type TimeWindow = 3 | 6 | 12;

export default function Dashboard() {
  const [mounted, setMounted] = useState(false);
  const [cycles, setCycles] = useState<Cycle[]>([]);
  const [timeWindow, setTimeWindow] = useState<TimeWindow>(6);

  useEffect(() => {
    setMounted(true);
    const data = loadData();
    setCycles(data.cycles);
  }, []);

  if (!mounted) {
    return (
      <section aria-label="Dashboard">
        <h1 className="text-2xl sm:text-3xl font-bold text-rose-700 dark:text-rose-300 mb-4">
          Dashboard
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400">Loading charts...</p>
      </section>
    );
  }

  if (cycles.length === 0) {
    return (
      <section aria-label="Dashboard">
        <h1 className="text-2xl sm:text-3xl font-bold text-rose-700 dark:text-rose-300 mb-4">
          Dashboard
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          View your cycle trends, average lengths, and symptom patterns over
          time.
        </p>
        <div className="mt-6 p-8 rounded-2xl border border-rose-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-center">
          <p className="text-zinc-500 dark:text-zinc-400">
            Dashboard charts will appear here once you have logged cycle data.
          </p>
        </div>
      </section>
    );
  }

  const stats = getSummaryStats(cycles, timeWindow);
  const cycleLengthData = getCycleLengthData(cycles, timeWindow);
  const periodDurationData = getPeriodDurationData(cycles, timeWindow);
  const symptomFreqData = getSymptomFrequencyData(cycles, timeWindow);
  const flowPatternData = getFlowPatternData(cycles, timeWindow);

  return (
    <section aria-label="Dashboard">
      <h1 className="text-2xl sm:text-3xl font-bold text-rose-700 dark:text-rose-300 mb-4">
        Dashboard
      </h1>
      <p className="text-zinc-600 dark:text-zinc-400 mb-6">
        View your cycle trends, average lengths, and symptom patterns over time.
      </p>

      {/* Time Window Selector */}
      <nav aria-label="Time window selector" className="mb-6">
        <div className="inline-flex rounded-lg border border-rose-200 dark:border-zinc-700 overflow-hidden">
          {([3, 6, 12] as TimeWindow[]).map((window) => (
            <button
              key={window}
              onClick={() => setTimeWindow(window)}
              className={`px-4 py-2 text-sm font-medium transition-colors ${
                timeWindow === window
                  ? "bg-rose-600 text-white"
                  : "bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-rose-50 dark:hover:bg-zinc-800"
              }`}
            >
              {window} Months
            </button>
          ))}
        </div>
      </nav>

      {/* Summary Statistics */}
      <section aria-label="Summary statistics" className="mb-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <article className="p-4 rounded-xl border border-rose-100 dark:border-zinc-800 bg-white dark:bg-zinc-900">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
              Avg Cycle Length
            </p>
            <p className="mt-1 text-2xl font-bold text-rose-700 dark:text-rose-300">
              {stats.avgCycleLength !== null
                ? `${stats.avgCycleLength} days`
                : "--"}
            </p>
          </article>

          <article className="p-4 rounded-xl border border-rose-100 dark:border-zinc-800 bg-white dark:bg-zinc-900">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
              Avg Period Duration
            </p>
            <p className="mt-1 text-2xl font-bold text-rose-700 dark:text-rose-300">
              {stats.avgPeriodDuration !== null
                ? `${stats.avgPeriodDuration} days`
                : "--"}
            </p>
          </article>

          <article className="p-4 rounded-xl border border-rose-100 dark:border-zinc-800 bg-white dark:bg-zinc-900">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
              Most Common Symptom
            </p>
            <p className="mt-1 text-lg font-bold text-rose-700 dark:text-rose-300 capitalize">
              {stats.mostCommonSymptom ?? "--"}
            </p>
          </article>

          <article className="p-4 rounded-xl border border-rose-100 dark:border-zinc-800 bg-white dark:bg-zinc-900">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
              Total Cycles
            </p>
            <p className="mt-1 text-2xl font-bold text-rose-700 dark:text-rose-300">
              {stats.totalCycles}
            </p>
          </article>
        </div>
      </section>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cycle Length Chart */}
        <section
          aria-label="Cycle length chart"
          className="p-4 sm:p-6 rounded-2xl border border-rose-100 dark:border-zinc-800 bg-white dark:bg-zinc-900"
        >
          <h2 className="text-lg font-semibold text-zinc-800 dark:text-zinc-200 mb-4">
            Cycle Length Over Time
          </h2>
          {cycleLengthData.labels.length > 0 ? (
            <div className="relative w-full" style={{ minHeight: "250px" }}>
              <Line
                data={{
                  labels: cycleLengthData.labels,
                  datasets: [
                    {
                      label: "Cycle Length (days)",
                      data: cycleLengthData.lengths,
                      borderColor: "rgb(225, 29, 72)",
                      backgroundColor: "rgba(225, 29, 72, 0.1)",
                      tension: 0.3,
                      fill: true,
                      pointBackgroundColor: cycleLengthData.lengths.map(
                        (len) =>
                          len < 21 || len > 35
                            ? "rgb(239, 68, 68)"
                            : "rgb(225, 29, 72)"
                      ),
                      pointRadius: cycleLengthData.lengths.map((len) =>
                        len < 21 || len > 35 ? 6 : 4
                      ),
                    },
                    {
                      label: "Average (28 days)",
                      data: cycleLengthData.labels.map(() => 28),
                      borderColor: "rgba(156, 163, 175, 0.6)",
                      borderDash: [5, 5],
                      pointRadius: 0,
                      fill: false,
                    },
                  ],
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { position: "bottom" },
                    tooltip: {
                      callbacks: {
                        afterLabel: (context) => {
                          const value = context.parsed.y;
                          if (value !== null && value < 21) return "Irregular: too short (<21 days)";
                          if (value !== null && value > 35) return "Irregular: too long (>35 days)";
                          return "";
                        },
                      },
                    },
                  },
                  scales: {
                    y: {
                      beginAtZero: false,
                      title: { display: true, text: "Days" },
                    },
                  },
                }}
              />
            </div>
          ) : (
            <p className="text-sm text-zinc-500 dark:text-zinc-400 text-center py-8">
              Need at least 2 cycles to show cycle length trends.
            </p>
          )}
        </section>

        {/* Period Duration Chart */}
        <section
          aria-label="Period duration chart"
          className="p-4 sm:p-6 rounded-2xl border border-rose-100 dark:border-zinc-800 bg-white dark:bg-zinc-900"
        >
          <h2 className="text-lg font-semibold text-zinc-800 dark:text-zinc-200 mb-4">
            Period Duration
          </h2>
          {periodDurationData.labels.length > 0 ? (
            <div className="relative w-full" style={{ minHeight: "250px" }}>
              <Bar
                data={{
                  labels: periodDurationData.labels,
                  datasets: [
                    {
                      label: "Duration (days)",
                      data: periodDurationData.durations,
                      backgroundColor: periodDurationData.durations.map(
                        (dur) =>
                          dur > 7
                            ? "rgba(239, 68, 68, 0.7)"
                            : "rgba(244, 63, 94, 0.6)"
                      ),
                      borderColor: periodDurationData.durations.map((dur) =>
                        dur > 7
                          ? "rgb(239, 68, 68)"
                          : "rgb(244, 63, 94)"
                      ),
                      borderWidth: 1,
                    },
                  ],
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { position: "bottom" },
                    tooltip: {
                      callbacks: {
                        afterLabel: (context) => {
                          const value = context.parsed.y;
                          if (value !== null && value > 7) return "Irregular: >7 days";
                          return "";
                        },
                      },
                    },
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                      title: { display: true, text: "Days" },
                    },
                  },
                }}
              />
            </div>
          ) : (
            <p className="text-sm text-zinc-500 dark:text-zinc-400 text-center py-8">
              No period data available for this time window.
            </p>
          )}
        </section>

        {/* Symptom Frequency Chart */}
        <section
          aria-label="Symptom frequency chart"
          className="p-4 sm:p-6 rounded-2xl border border-rose-100 dark:border-zinc-800 bg-white dark:bg-zinc-900"
        >
          <h2 className="text-lg font-semibold text-zinc-800 dark:text-zinc-200 mb-4">
            Symptom Frequency
          </h2>
          {symptomFreqData.symptoms.length > 0 ? (
            <div className="relative w-full" style={{ minHeight: "250px" }}>
              <Doughnut
                data={{
                  labels: symptomFreqData.symptoms,
                  datasets: [
                    {
                      label: "Occurrences",
                      data: symptomFreqData.counts,
                      backgroundColor: [
                        "rgba(225, 29, 72, 0.7)",
                        "rgba(251, 113, 133, 0.7)",
                        "rgba(253, 164, 175, 0.7)",
                        "rgba(244, 114, 182, 0.7)",
                        "rgba(236, 72, 153, 0.7)",
                        "rgba(219, 39, 119, 0.7)",
                        "rgba(190, 18, 60, 0.7)",
                        "rgba(159, 18, 57, 0.7)",
                      ],
                      borderColor: [
                        "rgb(225, 29, 72)",
                        "rgb(251, 113, 133)",
                        "rgb(253, 164, 175)",
                        "rgb(244, 114, 182)",
                        "rgb(236, 72, 153)",
                        "rgb(219, 39, 119)",
                        "rgb(190, 18, 60)",
                        "rgb(159, 18, 57)",
                      ],
                      borderWidth: 1,
                    },
                  ],
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { position: "bottom" },
                  },
                }}
              />
            </div>
          ) : (
            <p className="text-sm text-zinc-500 dark:text-zinc-400 text-center py-8">
              No symptoms logged in this time window.
            </p>
          )}
        </section>

        {/* Flow Pattern Chart */}
        <section
          aria-label="Flow pattern chart"
          className="p-4 sm:p-6 rounded-2xl border border-rose-100 dark:border-zinc-800 bg-white dark:bg-zinc-900"
        >
          <h2 className="text-lg font-semibold text-zinc-800 dark:text-zinc-200 mb-4">
            Flow Intensity Pattern
          </h2>
          {flowPatternData.labels.length > 0 ? (
            <div className="relative w-full" style={{ minHeight: "250px" }}>
              <Bar
                data={{
                  labels: flowPatternData.labels,
                  datasets: [
                    {
                      label: "Light",
                      data: flowPatternData.light,
                      backgroundColor: "rgba(253, 164, 175, 0.7)",
                      borderColor: "rgb(253, 164, 175)",
                      borderWidth: 1,
                    },
                    {
                      label: "Medium",
                      data: flowPatternData.medium,
                      backgroundColor: "rgba(244, 63, 94, 0.7)",
                      borderColor: "rgb(244, 63, 94)",
                      borderWidth: 1,
                    },
                    {
                      label: "Heavy",
                      data: flowPatternData.heavy,
                      backgroundColor: "rgba(159, 18, 57, 0.7)",
                      borderColor: "rgb(159, 18, 57)",
                      borderWidth: 1,
                    },
                  ],
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { position: "bottom" },
                  },
                  scales: {
                    x: { stacked: true },
                    y: {
                      stacked: true,
                      beginAtZero: true,
                      title: { display: true, text: "Days" },
                    },
                  },
                }}
              />
            </div>
          ) : (
            <p className="text-sm text-zinc-500 dark:text-zinc-400 text-center py-8">
              No flow data available for this time window.
            </p>
          )}
        </section>
      </div>
    </section>
  );
}
