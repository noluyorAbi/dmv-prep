import type { APIRoute } from 'astro';
import { TOPICS } from '../data/topics';
import { BANK } from '../data/bank';

export const GET: APIRoute = ({ site }) => {
  const o = (site ?? new URL('https://dmv.adatepe.dev')).origin;
  const lines = [
    '# DMV Prep Kalifornien',
    '',
    `> Kostenlose, inoffizielle Lernhilfe (Deutsch) für den California DMV Knowledge Test (Class C) und die Fahrprüfung. ${BANK.length} Übungsfragen auf Englisch mit deutscher Übersetzung, Erklärung und Verweis auf das California Driver's Handbook (DL 600, REV. 6/2025).`,
    '',
    '## Lernen',
    `- [Lernen nach Thema](${o}/lernen/): ${TOPICS.length} Themen mit Sofort-Feedback`,
    ...TOPICS.map((t) => `- [${t.de} (${t.en})](${o}/lernen/${t.id}/): ${t.blurb}`),
    `- [Deutschland vs. Kalifornien üben](${o}/lernen/deutschland-kalifornien/): ${BANK.filter((q) => q.tags?.includes('de-vs-ca')).length} Fragen zu den Regeln der Vergleichsseite (Tag de-vs-ca)`,
    `- [Prüfungssimulation](${o}/pruefung/): 36 Fragen, bestanden ab 30 richtigen`,
    `- [Karteikarten](${o}/karteikarten/): Zahlen und Verkehrszeichen`,
    '',
    '## Ratgeber',
    `- [Fahrprüfung](${o}/fahrpruefung/): Pre-Drive Check, Bewertung, Critical Driving Errors`,
    `- [REAL ID mit J-1 Visum](${o}/real-id/): Dokumente und Checkliste`,
    `- [Ablauf und Termin](${o}/termin/): vom Online-Antrag bis zur Karte`,
    `- [Deutschland vs. Kalifornien](${o}/deutschland-kalifornien/): Verkehrsregeln, die in Kalifornien anders sind als in Deutschland, mit StVO- und Handbook-Quellen`,
    `- [FAQ](${o}/faq/)`,
    `- [Quellen](${o}/quellen/): offizielle DMV-Quellen und Abweichungen`,
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
