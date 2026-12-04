// Exam format. Sources (see docs/SOURCES.md):
// - dmv.ca.gov Learner's Permits page: "a passing score is 80%".
// - DMV research reports on the Class C written tests (Masten 1998/1999; RSS-06-221, 2006):
//   applicants 18 and older take the DL 5 test with 36 questions,
//   applicants under 18 the DL 5T test with 46 questions.
// RSS-06-221 also states the passing standard then in force: at most 6 errors on the
// DL 5 (30 of 36 correct) and at most 8 errors on the DL 5T (38 of 46). Current DMV
// pages only state 80 %. The simulation uses the documented 30 of 36 and 38 of 46.
export const EXAM = {
  passPercent: 80,
  adult: { questions: 36, pass: 30 },
  minor: { questions: 46, pass: 38 },
} as const;
