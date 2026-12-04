<div align="center">

<img src="https://raw.githubusercontent.com/noluyorAbi/dmv-prep/main/public/og.png" width="100%" alt="DMV Prep Kalifornien: Knowledge Test und Fahrprüfung auf Deutsch üben">

<b>Lernhilfe für den kalifornischen Führerschein: Knowledge Test auf Englisch üben, mit deutscher Übersetzung und Erklärung.</b>

<br>
<br>

<a href="https://dmv.adatepe.dev"><img src="https://img.shields.io/badge/Live-dmv.adatepe.dev-2a4fd6?style=for-the-badge" alt="Live: dmv.adatepe.dev"></a>
<a href="https://github.com/noluyorAbi/dmv-prep/blob/main/LICENSE"><img src="https://img.shields.io/badge/License-MIT-0b0b0b?style=for-the-badge" alt="License: MIT"></a>
<a href="https://astro.build"><img src="https://img.shields.io/badge/Astro-7-ff5d01?style=for-the-badge&logo=astro&logoColor=white" alt="Built with Astro 7"></a>

</div>

<br>

**[dmv.adatepe.dev](https://dmv.adatepe.dev)** hilft dir, den California DMV Knowledge Test (Class C) beim ersten Versuch zu bestehen. Jede Frage steht auf Englisch im Wortlaut des Handbuchs (eigene Übungsfragen, keine echten Prüfungsfragen). Darunter stehen die deutsche Übersetzung, eine kurze Erklärung und der Abschnitt im offiziellen California Driver's Handbook, aus dem die Antwort stammt.

Gebaut für Erwachsene, die in Kalifornien zum ersten Mal einen Führerschein beantragen, etwa mit deutschem Führerschein und J-1 Visum. Für sie sind Wissenstest und Fahrprüfung Pflicht.

## Funktionen

| Bereich | Was er macht |
|---|---|
| Lernen nach Thema | Über 200 Fragen in 20 Themen, von Vorfahrt und Schildern bis Alkohol und Versicherung. Nach jeder Antwort siehst du sofort die Lösung mit Erklärung. |
| Prüfungssimulation | 36 Fragen aus allen Themen, bestanden ab 30 richtigen. Zwischendurch gibt es keine Lösungen, am Ende eine Auswertung pro Thema und alle Fehler mit Erklärung. Langform mit 46 Fragen optional. |
| Fehler wiederholen | Falsche Antworten kommen in Leitner-Boxen und kehren nach 1, 2, 4 und 7 Tagen zurück, bis sie sitzen. |
| Karteikarten | Die Zahlen, die im Test vorkommen (Fuß, mph, Tage, Blutalkohol in Prozent, Punkte), und 25 Verkehrszeichen als eigene SVG-Zeichnungen. |
| Fortschritt | Trefferquote pro Thema, Lernserie, Verlauf der Simulationen, Export und Import. |
| Fahrprüfung | Pre-Drive Safety Check mit allen 17 Punkten, Bewertung, Critical Driving Errors und typische Stolperfallen. |
| REAL ID mit J-1 | Dokumenten-Checkliste (Pass, I-94, DS-2019, SSN, zwei Wohnsitznachweise), Gebühr, Gültigkeit. |
| Ablauf und Termin | Vom Online-Antrag bis zur Karte im Briefkasten, als abhakbare Checkliste. |
| Deutschland vs. Kalifornien | 21 Regeln nebeneinander, links StVO, rechts Handbook, jeweils mit Quelle: rechts vor links, 4-Way-Stop, Rot rechts abbiegen, Schulbus, Rettungsgasse, Bordsteinfarben und mehr. Mit eigenen Skizzen, vier kurzen Animationen und einem Filter, der nur die passenden Fragen (Tag `de-vs-ca`) übt. |

Alles läuft im Browser. Es gibt kein Konto, kein Tracking und keine Cookies. Dein Fortschritt liegt nur im localStorage deines Browsers.

## Wie die Inhalte geprüft wurden

- Grundlage ist das **California Driver's Handbook, DL 600 (REV. 6/2025)**, ergänzt durch die aktuellen Seiten auf dmv.ca.gov. Stand der Prüfung: 3. Dezember 2026.
- Für jede Frage gibt es ein wörtliches Zitat aus dem Handbuch, das die richtige Antwort belegt. Ein Skript prüft, dass jedes Zitat wirklich im Handbuchtext steht. Zitate und Skript liegen nicht im öffentlichen Repo, weil sie längere Handbuchpassagen enthalten.
- Danach haben unabhängige Prüfer jede Frage ohne Lösung aus dem Handbuch beantwortet und mit dem Schlüssel verglichen.
- Zahlen, die sich nicht belegen ließen, wurden weggelassen. Abweichungen zwischen DMV-Seiten stehen in [docs/SOURCES.md](https://github.com/noluyorAbi/dmv-prep/blob/main/docs/SOURCES.md).
- Die Fragen sind eigene Formulierungen, keine Kopien echter Prüfungsfragen.

**Zur Testlänge:** Auf dmv.ca.gov steht als Bestehensgrenze 80 %. Dass Erwachsene 36 Fragen bekommen (unter 18: 46), stammt aus einem Forschungsbericht des DMV von 2006. Derselbe Bericht nennt als Bestehensstandard höchstens 6 Fehler, also 30 von 36 richtig. So zählt auch die Simulation.

## Lokal starten

Voraussetzungen: Node 24 und pnpm.

```bash
git clone https://github.com/noluyorAbi/dmv-prep.git
cd dmv-prep
pnpm install
pnpm dev          # http://localhost:4321
pnpm build        # prüft zuerst den Fragenkatalog, baut dann nach dist/
pnpm check        # TypeScript und Astro prüfen
pnpm test:e2e     # Playwright: Seiten, Abläufe, Speicherung
```

`pnpm build` führt vorher `scripts/verify-bank.mjs` aus. Das Skript bricht ab, wenn eine Frage nicht genau drei Antworten hat, wenn eine ID doppelt vorkommt, wenn ein Handbuchabschnitt falsch benannt ist oder wenn ein Text einen Gedankenstrich enthält.

### Animationen neu rendern

Die vier Animationen auf der Vergleichsseite entstehen mit [Remotion](https://www.remotion.dev/) aus denselben Zeichenfunktionen wie die Skizzen (`src/lib/scenes/`). Das Remotion-Projekt liegt in `video/` und hat eigene Abhängigkeiten, die der Website-Build nie installiert.

```bash
cd video
npm install
npm run render    # schreibt public/media/*.webm und *.mp4 (je unter 100 KB)
npm run studio    # Vorschau im Browser
```

Ist schon ein `chrome-headless-shell` installiert, spart `REMOTION_BROWSER=/pfad/zur/chrome-headless-shell npm run render` den Download. Für die mp4-Dateien wird `ffmpeg` im PATH gebraucht.

## Aufbau

```
src/
  data/questions/*.json   Fragenkatalog, eine Datei pro Thema
  data/topics.ts          20 Themen
  data/signs.ts           Verkehrszeichen: Form, Bedeutung, Handbuch-Verweis
  data/flashcards.ts      Zahlen-Karteikarten
  lib/quiz.ts             Quiz-Engine für Übung, Simulation und Wiederholung
  lib/storage.ts          localStorage-Schema (dmv-prep:v1) und Leitner-Logik
  lib/sign-svg.ts         SVG-Zeichnungen der Schilder
  lib/scenes/             Verkehrsszenen (SVG) für Skizzen und Animationen
  data/de-ca.ts           Vergleichskarten Deutschland und Kalifornien
  pages/                  Seiten (Astro, statisch)
scripts/verify-bank.mjs   Prüfung des Fragenkatalogs vor jedem Build
tests/e2e/                Playwright-Tests
docs/SOURCES.md           Alle Quellen und Entscheidungen
video/                    Remotion-Projekt für die Animationen
```

Technik: [Astro 7](https://astro.build) mit statischer Ausgabe, etwas TypeScript für die interaktiven Teile und kein UI-Framework. Die Schrift ist [Overpass](https://github.com/RedHatOfficial/Overpass) (SIL Open Font License 1.1), angelehnt an die Schrift auf US-Verkehrsschildern. Gehostet wird auf Vercel.

## English summary

A free, static study site for the California DMV Class C knowledge test, aimed at German speakers. Every question is an original practice question in English, worded after the handbook, with a German translation, an explanation and the handbook section it comes from. It has topic practice, a 36-question exam simulation (pass at 30), Leitner spaced repetition for wrong answers, flashcards for the numbers and signs, a behind-the-wheel test guide, and a REAL ID document checklist for J-1 visa holders. All content was checked against the California Driver's Handbook (DL 600, REV. 6/2025) and dmv.ca.gov on 2026-12-03. Progress stays in the browser's localStorage.

## Haftungsausschluss

Inoffizielle Lernhilfe ohne Verbindung zum California Department of Motor Vehicles. Maßgeblich sind das offizielle [California Driver's Handbook](https://www.dmv.ca.gov/portal/handbook/california-driver-handbook/) und [dmv.ca.gov](https://www.dmv.ca.gov). Regeln, Gebühren und Dokumente können sich ändern. Wenn dir ein Fehler auffällt, öffne bitte ein [Issue](https://github.com/noluyorAbi/dmv-prep/issues).

## Lizenz

[MIT](https://github.com/noluyorAbi/dmv-prep/blob/main/LICENSE). Die Schrift Overpass steht unter der SIL Open Font License 1.1.
