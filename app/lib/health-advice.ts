export interface HealthAdviceEntry {
  id: string;
  title: string;
  content: string;
  category: "nutrition" | "exercise" | "pain-management" | "when-to-see-doctor";
  sourceName: string;
  sourceUrl: string;
  lastReviewed: string;
}

export const healthAdviceData: HealthAdviceEntry[] = [
  // Nutrition
  {
    id: "nutrition-1",
    title: "Iron-Rich Foods During Menstruation",
    content:
      "Menstrual blood loss can lead to iron depletion. Include iron-rich foods such as red meat, beans, lentils, fortified cereals, and dark leafy greens in your diet, especially during your period. Vitamin C-rich foods can help improve iron absorption.",
    category: "nutrition",
    sourceName: "NHS",
    sourceUrl: "https://www.nhs.uk/conditions/iron-deficiency-anaemia/",
    lastReviewed: "2024-03-15",
  },
  {
    id: "nutrition-2",
    title: "Calcium and Vitamin D for PMS Relief",
    content:
      "Research suggests that adequate calcium and vitamin D intake may help reduce premenstrual symptoms. Include dairy products, fortified plant milks, leafy greens, and fatty fish in your diet. Aim for 1000mg of calcium daily.",
    category: "nutrition",
    sourceName: "Mayo Clinic",
    sourceUrl:
      "https://www.mayoclinic.org/diseases-conditions/premenstrual-syndrome/diagnosis-treatment/drc-20349405",
    lastReviewed: "2024-01-20",
  },
  {
    id: "nutrition-3",
    title: "Hydration and Reducing Bloating",
    content:
      "Drinking plenty of water can help reduce bloating and fluid retention during your menstrual cycle. Aim for 6-8 glasses daily. Reducing salt intake in the days before your period may also help minimize water retention and discomfort.",
    category: "nutrition",
    sourceName: "NHS",
    sourceUrl: "https://www.nhs.uk/conditions/periods/pms/",
    lastReviewed: "2024-02-10",
  },
  {
    id: "nutrition-4",
    title: "Omega-3 Fatty Acids and Menstrual Pain",
    content:
      "Omega-3 fatty acids found in fatty fish, walnuts, and flaxseeds have anti-inflammatory properties that may help reduce menstrual cramp severity. Consider including these foods regularly in your diet.",
    category: "nutrition",
    sourceName: "ACOG",
    sourceUrl: "https://www.acog.org/womens-health/faqs/dysmenorrhea-painful-periods",
    lastReviewed: "2024-04-05",
  },
  {
    id: "nutrition-5",
    title: "Healthy Diet and Menstrual Health",
    content:
      "A balanced diet with adequate fruits, vegetables, whole grains, and lean proteins supports overall reproductive health. WHO recommends limiting free sugars to less than 10% of total energy intake and reducing sodium to help manage bloating and fluid retention during the menstrual cycle.",
    category: "nutrition",
    sourceName: "WHO",
    sourceUrl: "https://www.who.int/news-room/fact-sheets/detail/healthy-diet",
    lastReviewed: "2024-09-10",
  },

  // Exercise
  {
    id: "exercise-1",
    title: "Exercise During Your Period",
    content:
      "Regular physical activity can help relieve menstrual symptoms including cramps, bloating, and mood changes. Moderate exercise such as walking, swimming, or yoga is generally safe and beneficial during your period.",
    category: "exercise",
    sourceName: "NHS",
    sourceUrl: "https://www.nhs.uk/conditions/periods/",
    lastReviewed: "2024-03-01",
  },
  {
    id: "exercise-2",
    title: "Yoga and Stretching for Cramp Relief",
    content:
      "Gentle yoga poses and stretching can help relax the pelvic muscles and reduce period cramp intensity. Poses like child's pose, cat-cow, and reclining twist may provide relief. Regular practice throughout the month may also reduce overall symptom severity.",
    category: "exercise",
    sourceName: "Mayo Clinic",
    sourceUrl:
      "https://www.mayoclinic.org/diseases-conditions/menstrual-cramps/diagnosis-treatment/drc-20374944",
    lastReviewed: "2024-02-15",
  },
  {
    id: "exercise-3",
    title: "Aerobic Exercise and Cycle Regularity",
    content:
      "Regular moderate aerobic exercise (150 minutes per week) can help maintain regular menstrual cycles. However, excessive high-intensity exercise may disrupt cycles. Finding a balanced routine is important for menstrual health.",
    category: "exercise",
    sourceName: "ACOG",
    sourceUrl: "https://www.acog.org/womens-health/faqs/exercise-during-pregnancy",
    lastReviewed: "2024-01-10",
  },
  {
    id: "exercise-5",
    title: "WHO Physical Activity Recommendations for Women",
    content:
      "The WHO recommends adults aged 18-64 do at least 150-300 minutes of moderate-intensity aerobic physical activity per week. Regular physical activity helps regulate menstrual cycles, reduces period pain, and improves mood. Muscle-strengthening activities on 2 or more days per week provide additional health benefits.",
    category: "exercise",
    sourceName: "WHO",
    sourceUrl: "https://www.who.int/news-room/fact-sheets/detail/physical-activity",
    lastReviewed: "2024-10-05",
  },
  {
    id: "exercise-4",
    title: "Physical Activity and PMS Management",
    content:
      "Engaging in regular aerobic exercise such as brisk walking, cycling, or swimming can significantly reduce premenstrual syndrome symptoms including fatigue, depression, and difficulty concentrating.",
    category: "exercise",
    sourceName: "NHS",
    sourceUrl: "https://www.nhs.uk/conditions/periods/pms/",
    lastReviewed: "2024-03-20",
  },

  // Pain Management
  {
    id: "pain-1",
    title: "Heat Therapy for Menstrual Cramps",
    content:
      "Applying a heat pad or hot water bottle to your lower abdomen can relax the uterine muscles and relieve menstrual cramps. Studies show heat therapy can be as effective as over-the-counter pain medications for many people.",
    category: "pain-management",
    sourceName: "NHS",
    sourceUrl: "https://www.nhs.uk/conditions/period-pain/",
    lastReviewed: "2024-04-01",
  },
  {
    id: "pain-2",
    title: "Over-the-Counter Pain Relief Options",
    content:
      "NSAIDs such as ibuprofen can effectively reduce menstrual pain by lowering prostaglandin levels. Start taking them at the first sign of your period or pain, and continue for 2-3 days. Always follow dosage instructions and consult your pharmacist if unsure.",
    category: "pain-management",
    sourceName: "Mayo Clinic",
    sourceUrl:
      "https://www.mayoclinic.org/diseases-conditions/menstrual-cramps/diagnosis-treatment/drc-20374944",
    lastReviewed: "2024-02-28",
  },
  {
    id: "pain-3",
    title: "Managing Severe Period Pain",
    content:
      "If over-the-counter pain relief and home remedies are not enough, talk to your doctor. Severe period pain (dysmenorrhea) may benefit from hormonal treatments or other prescription options. Persistent severe pain should always be evaluated by a healthcare provider.",
    category: "pain-management",
    sourceName: "ACOG",
    sourceUrl: "https://www.acog.org/womens-health/faqs/dysmenorrhea-painful-periods",
    lastReviewed: "2024-03-10",
  },
  {
    id: "pain-4",
    title: "Transcutaneous Electrical Nerve Stimulation (TENS)",
    content:
      "TENS devices send mild electrical impulses to the skin to reduce pain perception. Some people find TENS helpful for managing menstrual cramps. They are available without a prescription and can be used alongside other treatments.",
    category: "pain-management",
    sourceName: "NHS",
    sourceUrl: "https://www.nhs.uk/conditions/period-pain/",
    lastReviewed: "2024-01-25",
  },

  // When to See a Doctor
  {
    id: "doctor-1",
    title: "When Periods Become Unusually Heavy",
    content:
      "Seek medical advice if you regularly soak through a pad or tampon every hour for several hours, need to use double protection, pass blood clots larger than a 10p coin, or if heavy periods interfere with your daily life.",
    category: "when-to-see-doctor",
    sourceName: "NHS",
    sourceUrl: "https://www.nhs.uk/conditions/heavy-periods/",
    lastReviewed: "2024-04-10",
  },
  {
    id: "doctor-2",
    title: "Irregular Cycles: When to Be Concerned",
    content:
      "See your doctor if your periods suddenly become irregular, occur more frequently than every 21 days or less frequently than every 35 days, last longer than 7 days, or if you miss three or more periods in a row (and are not pregnant).",
    category: "when-to-see-doctor",
    sourceName: "Mayo Clinic",
    sourceUrl:
      "https://www.mayoclinic.org/healthy-lifestyle/womens-health/in-depth/menstrual-cycle/art-20047186",
    lastReviewed: "2024-02-05",
  },
  {
    id: "doctor-3",
    title: "Pain That Disrupts Daily Activities",
    content:
      "While some discomfort during periods is normal, pain that prevents you from working, attending school, or carrying out daily activities warrants a medical evaluation. This could indicate conditions like endometriosis or fibroids that benefit from treatment.",
    category: "when-to-see-doctor",
    sourceName: "ACOG",
    sourceUrl: "https://www.acog.org/womens-health/faqs/dysmenorrhea-painful-periods",
    lastReviewed: "2024-03-25",
  },
  {
    id: "doctor-4",
    title: "Bleeding Between Periods",
    content:
      "Bleeding or spotting between periods, after sex, or after menopause should be evaluated by a healthcare provider. While often caused by minor issues, it can sometimes indicate conditions that require treatment.",
    category: "when-to-see-doctor",
    sourceName: "NHS",
    sourceUrl: "https://www.nhs.uk/conditions/bleeding-between-periods/",
    lastReviewed: "2024-01-30",
  },
  {
    id: "doctor-5",
    title: "Adolescent Menstrual Health and When to Seek Care",
    content:
      "Adolescents who have not started menstruating by age 15, or who experience severe pain, very heavy bleeding, or cycles consistently outside 21-45 days should see a healthcare provider. Early evaluation can identify treatable conditions and support reproductive health.",
    category: "when-to-see-doctor",
    sourceName: "WHO",
    sourceUrl: "https://www.who.int/news-room/fact-sheets/detail/adolescent-health",
    lastReviewed: "2024-05-15",
  },
];

export const categoryLabels: Record<string, string> = {
  nutrition: "Nutrition",
  exercise: "Exercise",
  "pain-management": "Pain Management",
  "when-to-see-doctor": "When to See a Doctor",
};

export const categoryDescriptions: Record<string, string> = {
  nutrition: "Dietary tips to support your menstrual health",
  exercise: "Physical activity guidance for each phase of your cycle",
  "pain-management": "Evidence-based approaches to managing period pain",
  "when-to-see-doctor": "Signs that warrant professional medical attention",
};
