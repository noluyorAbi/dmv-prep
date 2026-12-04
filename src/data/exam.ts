// Exam format. Sources (see docs/SOURCES.md):
// - dmv.ca.gov Learner's Permits page: "a passing score is 80%".
// - DMV research reports on the Class C written tests (Masten 1998/1999; RSS-06-221, 2006):
//   applicants 18 and older take the DL 5 test with 36 questions,
//   applicants under 18 the DL 5T test with 46 questions.
// The simulation asks for 30 of 36 (83 %), slightly above the official 80 %,
// so a pass here means a pass on the official cut as well.
export const EXAM = {
  passPercent: 80,
  adult: { questions: 36, pass: 30 },
  minor: { questions: 46, pass: 38 },
} as const;
