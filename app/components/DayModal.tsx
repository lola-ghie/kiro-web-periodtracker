"use client";

import { useState } from "react";
import { CycleDay } from "@/app/types";

const PRESET_SYMPTOMS = [
  "cramps",
  "mood changes",
  "headache",
  "bloating",
  "fatigue",
];

interface DayModalProps {
  date: string;
  existingDay: CycleDay | null;
  onSave: (day: CycleDay) => void;
  onDelete: (date: string) => void;
  onClose: () => void;
}

export default function DayModal({
  date,
  existingDay,
  onSave,
  onDelete,
  onClose,
}: DayModalProps) {
  const [flow, setFlow] = useState<"light" | "medium" | "heavy">(
    existingDay?.flow ?? "medium"
  );
  const [symptoms, setSymptoms] = useState<string[]>(
    existingDay?.symptoms ?? []
  );
  const [customSymptom, setCustomSymptom] = useState("");
  const [isPeriodDay, setIsPeriodDay] = useState(!!existingDay);

  const formattedDate = new Date(date + "T12:00:00").toLocaleDateString(
    undefined,
    {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }
  );

  function toggleSymptom(symptom: string) {
    setSymptoms((prev) =>
      prev.includes(symptom)
        ? prev.filter((s) => s !== symptom)
        : [...prev, symptom]
    );
  }

  function addCustomSymptom() {
    const trimmed = customSymptom.trim();
    if (trimmed && !symptoms.includes(trimmed)) {
      setSymptoms((prev) => [...prev, trimmed]);
    }
    setCustomSymptom("");
  }

  function handleSave() {
    if (!isPeriodDay) {
      onDelete(date);
    } else {
      onSave({ date, flow, symptoms });
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      addCustomSymptom();
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Log details for ${formattedDate}`}
    >
      <article
        className="w-full max-w-md rounded-2xl bg-white dark:bg-zinc-900 shadow-xl border border-rose-100 dark:border-zinc-800 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <header className="px-6 py-4 border-b border-rose-50 dark:border-zinc-800">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-rose-700 dark:text-rose-300">
              {formattedDate}
            </h2>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 dark:hover:text-zinc-300 dark:hover:bg-zinc-800 transition-colors"
              aria-label="Close modal"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>
        </header>

        {/* Body */}
        <div className="px-6 py-4 space-y-5 max-h-[70vh] overflow-y-auto">
          {/* Period toggle */}
          <fieldset>
            <legend className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
              Period Day
            </legend>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={isPeriodDay}
                onChange={(e) => setIsPeriodDay(e.target.checked)}
                className="w-5 h-5 rounded border-rose-300 text-rose-600 focus:ring-rose-500"
              />
              <span className="text-sm text-zinc-600 dark:text-zinc-400">
                Mark this day as a period day
              </span>
            </label>
          </fieldset>

          {isPeriodDay && (
            <>
              {/* Flow Intensity */}
              <fieldset>
                <legend className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                  Flow Intensity
                </legend>
                <div className="flex gap-2">
                  {(["light", "medium", "heavy"] as const).map((level) => (
                    <label
                      key={level}
                      className={`flex-1 flex items-center justify-center px-3 py-2 rounded-lg border text-sm font-medium cursor-pointer transition-colors ${
                        flow === level
                          ? level === "light"
                            ? "bg-rose-50 border-rose-300 text-rose-700 dark:bg-rose-900/20 dark:border-rose-700 dark:text-rose-300"
                            : level === "medium"
                            ? "bg-rose-100 border-rose-400 text-rose-800 dark:bg-rose-900/40 dark:border-rose-600 dark:text-rose-200"
                            : "bg-rose-200 border-rose-500 text-rose-900 dark:bg-rose-900/60 dark:border-rose-500 dark:text-rose-100"
                          : "border-zinc-200 text-zinc-600 hover:border-rose-200 hover:bg-rose-50/50 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-rose-800 dark:hover:bg-rose-900/10"
                      }`}
                    >
                      <input
                        type="radio"
                        name="flow"
                        value={level}
                        checked={flow === level}
                        onChange={() => setFlow(level)}
                        className="sr-only"
                      />
                      <span className="capitalize">{level}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {/* Symptoms */}
              <fieldset>
                <legend className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                  Symptoms
                </legend>
                <div className="flex flex-wrap gap-2">
                  {PRESET_SYMPTOMS.map((symptom) => (
                    <label
                      key={symptom}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors border ${
                        symptoms.includes(symptom)
                          ? "bg-rose-100 border-rose-300 text-rose-700 dark:bg-rose-900/30 dark:border-rose-700 dark:text-rose-300"
                          : "border-zinc-200 text-zinc-600 hover:border-rose-200 hover:bg-rose-50/50 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-rose-800"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={symptoms.includes(symptom)}
                        onChange={() => toggleSymptom(symptom)}
                        className="sr-only"
                      />
                      <span className="capitalize">{symptom}</span>
                    </label>
                  ))}
                </div>

                {/* Custom symptoms already added */}
                {symptoms.filter((s) => !PRESET_SYMPTOMS.includes(s)).length >
                  0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {symptoms
                      .filter((s) => !PRESET_SYMPTOMS.includes(s))
                      .map((symptom) => (
                        <span
                          key={symptom}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium bg-purple-100 border border-purple-300 text-purple-700 dark:bg-purple-900/30 dark:border-purple-700 dark:text-purple-300"
                        >
                          {symptom}
                          <button
                            type="button"
                            onClick={() => toggleSymptom(symptom)}
                            className="ml-0.5 text-purple-500 hover:text-purple-700 dark:hover:text-purple-200"
                            aria-label={`Remove ${symptom}`}
                          >
                            &times;
                          </button>
                        </span>
                      ))}
                  </div>
                )}

                {/* Custom symptom input */}
                <div className="flex gap-2 mt-3">
                  <label className="sr-only" htmlFor="custom-symptom">
                    Add custom symptom
                  </label>
                  <input
                    id="custom-symptom"
                    type="text"
                    value={customSymptom}
                    onChange={(e) => setCustomSymptom(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Add custom symptom..."
                    className="flex-1 px-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-rose-300 dark:focus:ring-rose-700"
                  />
                  <button
                    type="button"
                    onClick={addCustomSymptom}
                    disabled={!customSymptom.trim()}
                    className="px-3 py-2 text-sm rounded-lg bg-rose-100 text-rose-700 hover:bg-rose-200 dark:bg-rose-900/30 dark:text-rose-300 dark:hover:bg-rose-900/50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    Add
                  </button>
                </div>
              </fieldset>
            </>
          )}
        </div>

        {/* Footer */}
        <footer className="px-6 py-4 border-t border-rose-50 dark:border-zinc-800 flex items-center justify-between gap-3">
          {existingDay && (
            <button
              type="button"
              onClick={() => onDelete(date)}
              className="px-4 py-2 text-sm font-medium rounded-lg text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 transition-colors"
            >
              Remove
            </button>
          )}
          <div className="flex gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium rounded-lg text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-2 text-sm font-medium rounded-lg bg-rose-600 text-white hover:bg-rose-700 dark:bg-rose-700 dark:hover:bg-rose-600 transition-colors"
            >
              Save
            </button>
          </div>
        </footer>
      </article>
    </div>
  );
}
