"use client";

import { useState } from "react";

interface QuestionnaireProps {
  onComplete: (answers: Record<string, string>) => void;
  onCancel: () => void;
}

interface Question {
  id: string;
  text: string;
  type: "radio" | "text";
  options?: string[];
}

const questions: Question[] = [
  {
    id: "pain_severity",
    text: "How would you rate your menstrual pain on average?",
    type: "radio",
    options: ["No pain", "Mild", "Moderate", "Severe", "Debilitating"],
  },
  {
    id: "bleeding_changes",
    text: "Have you noticed changes in your bleeding patterns recently?",
    type: "radio",
    options: [
      "No changes",
      "Heavier than usual",
      "Lighter than usual",
      "More irregular",
      "Spotting between periods",
    ],
  },
  {
    id: "associated_symptoms",
    text: "Which associated symptoms do you experience most often?",
    type: "radio",
    options: [
      "Severe cramps",
      "Nausea or vomiting",
      "Dizziness or fainting",
      "Extreme fatigue",
      "Mood changes or depression",
    ],
  },
  {
    id: "daily_impact",
    text: "How much do your periods affect your daily activities?",
    type: "radio",
    options: [
      "Not at all",
      "Slightly - manageable",
      "Moderately - some adjustments needed",
      "Significantly - miss work/school",
      "Severely - bedbound",
    ],
  },
  {
    id: "lifestyle_factors",
    text: "Have any of the following changed recently?",
    type: "radio",
    options: [
      "No recent changes",
      "Significant weight change",
      "New exercise routine",
      "Major dietary change",
      "New medication or contraception",
    ],
  },
  {
    id: "stress_level",
    text: "How would you rate your current stress level?",
    type: "radio",
    options: ["Very low", "Low", "Moderate", "High", "Very high"],
  },
  {
    id: "family_history",
    text: "Do you have a family history of menstrual disorders (e.g., endometriosis, PCOS, fibroids)?",
    type: "radio",
    options: ["No", "Yes", "Not sure"],
  },
  {
    id: "sleep_quality",
    text: "How would you describe your sleep quality during your period?",
    type: "radio",
    options: [
      "Good - no issues",
      "Slightly disturbed",
      "Often wake up at night",
      "Very poor sleep",
    ],
  },
  {
    id: "additional_notes",
    text: "Is there anything else you would like to mention about your symptoms or concerns?",
    type: "text",
  },
];

export default function Questionnaire({
  onComplete,
  onCancel,
}: QuestionnaireProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentPage, setCurrentPage] = useState(0);
  const questionsPerPage = 3;
  const totalPages = Math.ceil(questions.length / questionsPerPage);

  const currentQuestions = questions.slice(
    currentPage * questionsPerPage,
    (currentPage + 1) * questionsPerPage
  );

  const handleAnswer = (questionId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleNext = () => {
    if (currentPage < totalPages - 1) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handlePrev = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleSubmit = () => {
    onComplete(answers);
  };

  const isLastPage = currentPage === totalPages - 1;
  const answeredCount = Object.keys(answers).length;

  return (
    <section
      aria-label="Symptom questionnaire"
      className="rounded-2xl border border-rose-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6"
    >
      <div className="mb-6">
        <h2 className="text-xl font-bold text-rose-700 dark:text-rose-300">
          Symptom Questionnaire
        </h2>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
          Answer these questions to help generate a detailed report for your healthcare provider.
        </p>
        <div className="mt-3 flex items-center gap-2">
          <div className="flex-1 h-2 rounded-full bg-rose-100 dark:bg-zinc-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-rose-500 transition-all duration-300"
              style={{
                width: `${((currentPage + 1) / totalPages) * 100}%`,
              }}
            />
          </div>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            Page {currentPage + 1} of {totalPages}
          </span>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (isLastPage) {
            handleSubmit();
          } else {
            handleNext();
          }
        }}
      >
        <div className="space-y-6">
          {currentQuestions.map((question, index) => (
            <fieldset key={question.id} className="space-y-2">
              <legend className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                {currentPage * questionsPerPage + index + 1}. {question.text}
              </legend>

              {question.type === "radio" && question.options && (
                <div className="space-y-2 pl-4 pt-1">
                  {question.options.map((option) => (
                    <label
                      key={option}
                      className="flex items-center gap-3 cursor-pointer group"
                    >
                      <input
                        type="radio"
                        name={question.id}
                        value={option}
                        checked={answers[question.id] === option}
                        onChange={() => handleAnswer(question.id, option)}
                        className="w-4 h-4 text-rose-600 border-zinc-300 dark:border-zinc-600 focus:ring-rose-500"
                      />
                      <span className="text-sm text-zinc-700 dark:text-zinc-300 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
                        {option}
                      </span>
                    </label>
                  ))}
                </div>
              )}

              {question.type === "text" && (
                <div className="pl-4 pt-1">
                  <textarea
                    id={question.id}
                    value={answers[question.id] || ""}
                    onChange={(e) => handleAnswer(question.id, e.target.value)}
                    rows={3}
                    className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-3 py-2 text-sm text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-rose-500 resize-none"
                    placeholder="Type your answer here..."
                  />
                </div>
              )}
            </fieldset>
          ))}
        </div>

        <div className="mt-8 flex items-center justify-between">
          <div className="flex gap-2">
            {currentPage > 0 && (
              <button
                type="button"
                onClick={handlePrev}
                className="rounded-lg border border-zinc-200 dark:border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
              >
                Previous
              </button>
            )}
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg border border-zinc-200 dark:border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
            >
              Cancel
            </button>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              {answeredCount}/{questions.length} answered
            </span>
            {isLastPage ? (
              <button
                type="submit"
                className="rounded-lg bg-rose-600 hover:bg-rose-700 text-white px-5 py-2 text-sm font-medium transition-colors"
              >
                Submit & Generate Report
              </button>
            ) : (
              <button
                type="submit"
                className="rounded-lg bg-rose-600 hover:bg-rose-700 text-white px-5 py-2 text-sm font-medium transition-colors"
              >
                Next
              </button>
            )}
          </div>
        </div>
      </form>
    </section>
  );
}
