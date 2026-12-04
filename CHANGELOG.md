# Changelog

## 1.1.0 (2026-12-04)

- New page "Deutschland vs. Kalifornien": 21 rules side by side, German side from the StVO and StVG, California side from the handbook, each with its source and a takeaway for the test.
- Question tag `de-vs-ca` on 36 questions (one new: row-13, a car on your left that stopped first at a 4-way stop goes first) and a practice page that drills only those, or the questions of a single card (`/lernen/deutschland-kalifornien/?karte=...`).
- Self-drawn traffic scenes (SVG): comparisons for uncontrolled and T intersections, emergency vehicles and right turns across a bike lane, plus curb colours and carpool lanes.
- Four short looping animations (4-way stop, right turn on red, school bus, freeway merge) rendered with Remotion from the same drawing code; 42 to 81 KB each, loaded only in view, paused off screen and replaced by a still under reduced motion.
- Logic fixes: Leitner reviews scheduled by learning day (a day starts at 04:00 local time), early reviews no longer promote, unknown question ids ignored in all counts, failed saves reported and remembered, stale views refreshed after reset, import and changes in other tabs, the nav badge stays still during a simulation.
- Fact-check fixes on guides, flashcards and sources; the exam page now states the documented 2006 cut (30 of 36) instead of calling it stricter than 80 %.

## 1.0.0 (2026-12-04)

- First public release at https://dmv.adatepe.dev.
- Over 200 practice questions in 20 topics, checked against the California Driver's Handbook (DL 600, REV. 6/2025).
- Topic practice, exam simulation (36 questions, pass at 30; long mode 46), Leitner review, flashcards, progress page.
- Guides: behind-the-wheel test, REAL ID with a J-1 visa, step by step appointment checklist, FAQ, sources.
