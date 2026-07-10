"use client";

import { useState, useEffect } from "react";
import { loadData, saveData, exportData, deleteAllData } from "@/app/lib/storage";
import { detectIrregularities } from "@/app/lib/cycle-utils";
import { generatePDFReport } from "@/app/lib/report-generator";
import { AppData, Report } from "@/app/types";
import IrregularityAlert from "@/app/components/IrregularityAlert";
import Questionnaire from "@/app/components/Questionnaire";

export default function Reports() {
  const [data, setData] = useState<AppData | null>(null);
  const [showQuestionnaire, setShowQuestionnaire] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    setData(loadData());
  }, []);

  if (!data) {
    return null;
  }

  const irregularities = detectIrregularities(data.cycles);

  const handleGenerateReport = () => {
    if (irregularities.length > 0) {
      setShowQuestionnaire(true);
    } else {
      generateAndSaveReport({});
    }
  };

  const generateAndSaveReport = (answers: Record<string, string>) => {
    const report: Report = {
      id: crypto.randomUUID(),
      generatedDate: new Date().toISOString().split("T")[0],
      irregularities: irregularities,
      questionnaireAnswers: answers,
    };

    const updatedData: AppData = {
      ...data,
      reports: [...data.reports, report],
    };

    saveData(updatedData);
    setData(updatedData);
    setShowQuestionnaire(false);

    // Generate and download the PDF
    generatePDFReport(updatedData, answers);
  };

  const handleQuestionnaireComplete = (answers: Record<string, string>) => {
    generateAndSaveReport(answers);
  };

  const handleRedownload = (report: Report) => {
    generatePDFReport(data, report.questionnaireAnswers);
  };

  const handleDeleteAll = () => {
    deleteAllData();
    setData({
      cycles: [],
      settings: { averageCycleLength: 28 },
      reports: [],
    });
    setShowDeleteConfirm(false);
  };

  if (showQuestionnaire) {
    return (
      <Questionnaire
        onComplete={handleQuestionnaireComplete}
        onCancel={() => setShowQuestionnaire(false)}
      />
    );
  }

  return (
    <section aria-label="Reports">
      <h1 className="text-2xl sm:text-3xl font-bold text-rose-700 dark:text-rose-300 mb-2">
        Reports
      </h1>
      <p className="text-zinc-600 dark:text-zinc-400 mb-6">
        Generate and download PDF reports of your cycle history and health data.
      </p>

      {/* Irregularity Alerts */}
      {data.cycles.length > 0 && (
        <IrregularityAlert
          cycles={data.cycles}
          onStartQuestionnaire={() => setShowQuestionnaire(true)}
        />
      )}

      {/* Generate Report */}
      <section
        aria-label="Generate report"
        className="rounded-2xl border border-rose-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 mb-6"
      >
        <h2 className="text-lg font-bold text-zinc-800 dark:text-zinc-200 mb-2">
          Generate New Report
        </h2>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-4">
          Create a PDF report summarizing your cycle history, detected irregularities, and suggested
          discussion topics for your healthcare provider.
        </p>
        {data.cycles.length === 0 ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400 italic">
            Log at least one cycle to generate a report.
          </p>
        ) : (
          <button
            onClick={handleGenerateReport}
            className="inline-flex items-center gap-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white px-5 py-2.5 text-sm font-medium transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M6 2a2 2 0 00-2 2v12a2 2 0 002 2h8a2 2 0 002-2V7.414A2 2 0 0015.414 6L12 2.586A2 2 0 0010.586 2H6zm5 6a1 1 0 10-2 0v3.586l-1.293-1.293a1 1 0 10-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 11.586V8z"
                clipRule="evenodd"
              />
            </svg>
            {irregularities.length > 0
              ? "Start Questionnaire & Generate Report"
              : "Generate PDF Report"}
          </button>
        )}
      </section>

      {/* Previous Reports */}
      {data.reports.length > 0 && (
        <section
          aria-label="Previous reports"
          className="rounded-2xl border border-rose-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 mb-6"
        >
          <h2 className="text-lg font-bold text-zinc-800 dark:text-zinc-200 mb-4">
            Previous Reports
          </h2>
          <div className="space-y-3">
            {[...data.reports].reverse().map((report) => (
              <article
                key={report.id}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-lg border border-zinc-100 dark:border-zinc-800 p-4"
              >
                <div>
                  <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                    Report from{" "}
                    {new Date(report.generatedDate).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    {report.irregularities.length > 0
                      ? `Irregularities: ${report.irregularities.map((i) => i.replace(/_/g, " ")).join(", ")}`
                      : "No irregularities detected"}
                  </p>
                </div>
                <button
                  onClick={() => handleRedownload(report)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 px-3 py-1.5 text-xs font-medium transition-colors"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-3.5 w-3.5"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Re-download PDF
                </button>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Data Management */}
      <section
        aria-label="Data management"
        className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 p-6"
      >
        <h2 className="text-lg font-bold text-zinc-800 dark:text-zinc-200 mb-2">
          Data Management
        </h2>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-4">
          Export your data as a JSON file for backup, or delete all data from this device.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={exportData}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 px-4 py-2 text-sm font-medium transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
            Export Data (JSON)
          </button>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-red-200 dark:border-red-900 bg-white dark:bg-zinc-800 hover:bg-red-50 dark:hover:bg-red-950/30 text-red-600 dark:text-red-400 px-4 py-2 text-sm font-medium transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
            Delete All Data
          </button>
        </div>

        {/* Delete Confirmation Dialog */}
        {showDeleteConfirm && (
          <div className="mt-4 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/30 p-4">
            <p className="text-sm font-medium text-red-800 dark:text-red-300 mb-3">
              Are you sure you want to delete all your data? This action cannot be undone.
            </p>
            <div className="flex gap-2">
              <button
                onClick={handleDeleteAll}
                className="rounded-lg bg-red-600 hover:bg-red-700 text-white px-4 py-2 text-sm font-medium transition-colors"
              >
                Yes, Delete Everything
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </section>
    </section>
  );
}
