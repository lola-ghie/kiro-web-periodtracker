export interface CycleDay {
  date: string;
  flow: "light" | "medium" | "heavy";
  symptoms: string[];
}

export interface Cycle {
  id: string;
  startDate: string;
  endDate: string;
  days: CycleDay[];
}

export interface Settings {
  averageCycleLength: number;
}

export interface Report {
  id: string;
  generatedDate: string;
  irregularities: string[];
  questionnaireAnswers: Record<string, string>;
}

export interface AppData {
  cycles: Cycle[];
  settings: Settings;
  reports: Report[];
}
