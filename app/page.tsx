"use client";

import { useState } from "react";
import Navigation from "@/app/components/Navigation";
import Calendar from "@/app/components/Calendar";
import Dashboard from "@/app/components/Dashboard";
import HealthAdvice from "@/app/components/HealthAdvice";
import Reports from "@/app/components/Reports";

export default function Home() {
  const [activeTab, setActiveTab] = useState("/");

  return (
    <div className="flex flex-col min-h-screen">
      <header>
        <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-6">
        {activeTab === "/" && <Calendar />}

        {activeTab === "/dashboard" && <Dashboard />}

        {activeTab === "/advice" && <HealthAdvice />}

        {activeTab === "/reports" && <Reports />}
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
