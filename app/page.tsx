"use client";

import { useState } from "react";
import Navigation from "@/app/components/Navigation";

export default function Home() {
  const [activeTab, setActiveTab] = useState("/");

  return (
    <div className="flex flex-col min-h-screen">
      <header>
        <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-6">
        {activeTab === "/" && (
          <section aria-label="Calendar">
            <h1 className="text-2xl sm:text-3xl font-bold text-rose-700 dark:text-rose-300 mb-4">
              Cycle Calendar
            </h1>
            <p className="text-zinc-600 dark:text-zinc-400">
              Track your period days, flow intensity, and symptoms. Log at least 2 cycles to unlock predictions.
            </p>
            <div className="mt-6 p-8 rounded-2xl border border-rose-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-center">
              <p className="text-zinc-500 dark:text-zinc-400">
                Calendar view coming soon. Start logging your cycle data to see it here.
              </p>
            </div>
          </section>
        )}

        {activeTab === "/dashboard" && (
          <section aria-label="Dashboard">
            <h1 className="text-2xl sm:text-3xl font-bold text-rose-700 dark:text-rose-300 mb-4">
              Dashboard
            </h1>
            <p className="text-zinc-600 dark:text-zinc-400">
              View your cycle trends, average lengths, and symptom patterns over time.
            </p>
            <div className="mt-6 p-8 rounded-2xl border border-rose-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-center">
              <p className="text-zinc-500 dark:text-zinc-400">
                Dashboard charts will appear here once you have logged cycle data.
              </p>
            </div>
          </section>
        )}

        {activeTab === "/advice" && (
          <section aria-label="Health Advice">
            <h1 className="text-2xl sm:text-3xl font-bold text-rose-700 dark:text-rose-300 mb-4">
              Health Advice
            </h1>
            <p className="text-zinc-600 dark:text-zinc-400">
              Evidence-based health information from trusted medical organizations.
            </p>
            <div className="mt-6 p-8 rounded-2xl border border-rose-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-center">
              <p className="text-zinc-500 dark:text-zinc-400">
                Curated health advice from WHO, Mayo Clinic, ACOG, and NHS will appear here.
              </p>
            </div>
          </section>
        )}

        {activeTab === "/reports" && (
          <section aria-label="Reports">
            <h1 className="text-2xl sm:text-3xl font-bold text-rose-700 dark:text-rose-300 mb-4">
              Reports
            </h1>
            <p className="text-zinc-600 dark:text-zinc-400">
              Generate and download PDF reports of your cycle history and health data.
            </p>
            <div className="mt-6 p-8 rounded-2xl border border-rose-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-center">
              <p className="text-zinc-500 dark:text-zinc-400">
                Report generation will be available once you have logged cycle data.
              </p>
            </div>
          </section>
        )}
      </main>

      <footer className="hidden md:block border-t border-rose-100 dark:border-zinc-800 bg-white dark:bg-zinc-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <p className="text-center text-sm text-zinc-500 dark:text-zinc-400">
            Your data is stored locally on your device. No data is sent to any server.
          </p>
        </div>
      </footer>
    </div>
  );
}
