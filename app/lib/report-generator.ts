import { jsPDF } from "jspdf";
import { AppData, Cycle } from "@/app/types";
import {
  calculateAverageCycleLength,
  detectIrregularities,
  getCycleLength,
  Irregularity,
} from "@/app/lib/cycle-utils";

const irregularityDescriptions: Record<Irregularity, string> = {
  cycle_too_short:
    "One or more cycles were shorter than 21 days, which may indicate a hormonal imbalance.",
  cycle_too_long:
    "One or more cycles were longer than 35 days, which could be related to stress or a medical condition.",
  period_too_long:
    "Period duration exceeded 7 days. Prolonged bleeding should be discussed with a healthcare provider.",
  missed_period:
    "A gap of more than 45 days between cycles was detected, suggesting a missed period.",
  sudden_flow_change:
    "A significant change in flow intensity between consecutive cycles was detected.",
};

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function getPeriodDuration(cycle: Cycle): number {
  if (!cycle.startDate || !cycle.endDate) return 0;
  const start = new Date(cycle.startDate);
  const end = new Date(cycle.endDate);
  return Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
}

export function generatePDFReport(
  data: AppData,
  questionnaireAnswers: Record<string, string>
): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  const addNewPageIfNeeded = (requiredSpace: number) => {
    if (y + requiredSpace > doc.internal.pageSize.getHeight() - margin) {
      doc.addPage();
      y = margin;
    }
  };

  // Calculate line height based on current font size (approximately fontSize * 0.5 for jsPDF)
  const getLineHeight = (fontSize: number): number => {
    return fontSize * 0.5;
  };

  // Title
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text("Menstrual Cycle Health Report", margin, y);
  y += 10;

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`Generated: ${formatDate(new Date().toISOString().split("T")[0])}`, margin, y);
  y += 15;

  // Disclaimer
  doc.setFontSize(9);
  doc.setFont("helvetica", "bolditalic");
  doc.setTextColor(180, 0, 0);
  const disclaimer =
    "DISCLAIMER: This is not a diagnosis - consult a healthcare professional. This report is for informational purposes only and should be shared with your doctor for proper medical evaluation.";
  const disclaimerLines = doc.splitTextToSize(disclaimer, contentWidth);
  doc.text(disclaimerLines, margin, y);
  y += disclaimerLines.length * getLineHeight(9) + 10;
  doc.setTextColor(0, 0, 0);

  // Cycle History Summary
  addNewPageIfNeeded(40);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("Cycle History Summary", margin, y);
  y += 8;

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");

  const cycles = [...data.cycles].sort(
    (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
  );

  doc.text(`Total cycles recorded: ${cycles.length}`, margin, y);
  y += 6;

  const avgLength = calculateAverageCycleLength(cycles);
  if (avgLength !== null) {
    doc.text(`Average cycle length: ${avgLength} days`, margin, y);
    y += 6;
  }

  if (cycles.length > 0) {
    const avgDuration =
      cycles.reduce((sum, c) => sum + getPeriodDuration(c), 0) / cycles.length;
    doc.text(`Average period duration: ${Math.round(avgDuration)} days`, margin, y);
    y += 6;

    doc.text(
      `Date range: ${formatDate(cycles[0].startDate)} - ${formatDate(cycles[cycles.length - 1].endDate || cycles[cycles.length - 1].startDate)}`,
      margin,
      y
    );
    y += 10;

    // Cycle table
    addNewPageIfNeeded(20 + cycles.length * 6);
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text("Individual Cycles:", margin, y);
    y += 7;

    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.text("Start Date", margin, y);
    doc.text("End Date", margin + 40, y);
    doc.text("Duration", margin + 80, y);
    doc.text("Cycle Length", margin + 110, y);
    y += 5;

    doc.setFont("helvetica", "normal");
    for (let i = 0; i < cycles.length; i++) {
      addNewPageIfNeeded(8);
      const cycle = cycles[i];
      const duration = getPeriodDuration(cycle);
      const cycleLength =
        i < cycles.length - 1 ? `${getCycleLength(cycles[i], cycles[i + 1])} days` : "-";

      doc.text(formatDate(cycle.startDate), margin, y);
      doc.text(cycle.endDate ? formatDate(cycle.endDate) : "-", margin + 40, y);
      doc.text(`${duration} days`, margin + 80, y);
      doc.text(cycleLength, margin + 110, y);
      y += 5;
    }
    y += 10;
  }

  // Irregularities
  const irregularities = detectIrregularities(cycles);
  addNewPageIfNeeded(30);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("Detected Irregularities", margin, y);
  y += 8;

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");

  if (irregularities.length === 0) {
    doc.text("No irregularities detected in your cycle data.", margin, y);
    y += 10;
  } else {
    for (const irregularity of irregularities) {
      addNewPageIfNeeded(15);
      doc.setFont("helvetica", "bold");
      const label = irregularity
        .replace(/_/g, " ")
        .replace(/\b\w/g, (l) => l.toUpperCase());
      doc.text(`- ${label}`, margin, y);
      y += 5;
      doc.setFont("helvetica", "normal");
      const descLines = doc.splitTextToSize(
        irregularityDescriptions[irregularity],
        contentWidth - 5
      );
      doc.text(descLines, margin + 5, y);
      y += descLines.length * getLineHeight(10) + 4;
    }
    y += 5;
  }

  // Questionnaire Answers
  if (Object.keys(questionnaireAnswers).length > 0) {
    addNewPageIfNeeded(30);
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Questionnaire Responses", margin, y);
    y += 8;

    doc.setFontSize(10);

    const questionLabels: Record<string, string> = {
      pain_severity: "Pain severity",
      bleeding_changes: "Bleeding pattern changes",
      associated_symptoms: "Most common associated symptoms",
      daily_impact: "Impact on daily activities",
      lifestyle_factors: "Recent lifestyle changes",
      stress_level: "Current stress level",
      family_history: "Family history of menstrual disorders",
      sleep_quality: "Sleep quality during period",
      additional_notes: "Additional notes",
    };

    for (const [key, value] of Object.entries(questionnaireAnswers)) {
      if (!value) continue;
      addNewPageIfNeeded(12);
      doc.setFont("helvetica", "bold");
      doc.text(`${questionLabels[key] || key}:`, margin, y);
      y += 5;
      doc.setFont("helvetica", "normal");
      const valueLines = doc.splitTextToSize(value, contentWidth - 5);
      doc.text(valueLines, margin + 5, y);
      y += valueLines.length * getLineHeight(10) + 4;
    }
    y += 5;
  }

  // Discussion Topics
  addNewPageIfNeeded(40);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("Suggested Discussion Topics for Your Doctor", margin, y);
  y += 8;

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");

  const topics: string[] = [
    "Review your cycle history and any changes in patterns",
  ];

  if (irregularities.includes("cycle_too_short") || irregularities.includes("cycle_too_long")) {
    topics.push("Discuss possible causes for irregular cycle lengths");
  }
  if (irregularities.includes("period_too_long")) {
    topics.push("Evaluate prolonged bleeding and potential treatments");
  }
  if (irregularities.includes("missed_period")) {
    topics.push("Investigate causes for missed periods");
  }
  if (irregularities.includes("sudden_flow_change")) {
    topics.push("Discuss sudden changes in flow intensity");
  }
  if (questionnaireAnswers.pain_severity === "Severe" || questionnaireAnswers.pain_severity === "Debilitating") {
    topics.push("Explore pain management options for severe menstrual pain");
  }
  if (questionnaireAnswers.daily_impact?.includes("miss work") || questionnaireAnswers.daily_impact?.includes("bedbound")) {
    topics.push("Discuss treatment options that could reduce impact on daily activities");
  }
  topics.push("Ask about any relevant screening or diagnostic tests");

  for (const topic of topics) {
    addNewPageIfNeeded(8);
    doc.text(`  \u2022 ${topic}`, margin, y);
    y += 6;
  }

  y += 10;

  // Final disclaimer
  addNewPageIfNeeded(20);
  doc.setFontSize(9);
  doc.setFont("helvetica", "bolditalic");
  doc.setTextColor(180, 0, 0);
  const finalDisclaimer =
    "REMINDER: This is not a diagnosis - consult a healthcare professional. This report is generated from self-reported data and is intended as a reference tool for discussions with your healthcare provider.";
  const finalLines = doc.splitTextToSize(finalDisclaimer, contentWidth);
  doc.text(finalLines, margin, y);

  // Save the PDF
  const fileName = `period-tracker-report-${new Date().toISOString().split("T")[0]}.pdf`;
  doc.save(fileName);
}
