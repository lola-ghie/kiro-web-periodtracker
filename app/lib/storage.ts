import { AppData } from "@/app/types";

const STORAGE_KEY = "period-tracker-data";

const DEFAULT_DATA: AppData = {
  cycles: [],
  settings: {
    averageCycleLength: 28,
  },
  reports: [],
};

export function loadData(): AppData {
  if (typeof window === "undefined") {
    return DEFAULT_DATA;
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return DEFAULT_DATA;
    }

    const parsed = JSON.parse(raw);

    // Validate structure and migrate if needed
    const data: AppData = {
      cycles: Array.isArray(parsed.cycles) ? parsed.cycles : [],
      settings: parsed.settings && typeof parsed.settings === "object"
        ? {
            averageCycleLength:
              typeof parsed.settings.averageCycleLength === "number"
                ? parsed.settings.averageCycleLength
                : 28,
          }
        : { averageCycleLength: 28 },
      reports: Array.isArray(parsed.reports) ? parsed.reports : [],
    };

    return data;
  } catch {
    // If data is corrupt, return defaults
    return DEFAULT_DATA;
  }
}

export function saveData(data: AppData): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    console.error("Failed to save data to localStorage");
  }
}

export function exportData(): void {
  const data = loadData();
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `period-tracker-export-${new Date().toISOString().split("T")[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function deleteAllData(): void {
  if (typeof window === "undefined") {
    return;
  }

  localStorage.removeItem(STORAGE_KEY);
}
