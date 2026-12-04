// Every source used for questions, numbers and checklists. Retrieved 2026-12-03.

export interface Source {
  title: string;
  url: string;
  /** revision or date as stated by the source */
  edition?: string;
  /** German: what it was used for */
  use: string;
}

export const RETRIEVED = '3. Dezember 2026';

export const PRIMARY: Source[] = [
  {
    title: 'California Driver’s Handbook (HTML)',
    url: 'https://www.dmv.ca.gov/portal/handbook/california-driver-handbook/',
    edition: 'DL 600 (REV. 6/2025)',
    use: 'Grundlage aller Fragen, Erklärungen und Karteikarten. Jede Frage nennt Abschnitt und Überschrift.',
  },
  {
    title: 'California Driver’s Handbook (PDF)',
    url: 'https://www.dmv.ca.gov/portal/file/california-driver-handbook-pdf/',
    edition: 'DL 600 ENGLISH (REV. 6/2025)',
    use: 'Abgleich mit der HTML-Fassung (Zahlen und Formulierungen).',
  },
  {
    title: 'Driving Test Criteria (Pre-Drive Checklist, DPE Scoring Criteria)',
    url: 'https://www.dmv.ca.gov/portal/handbook/driving-test-criteria/',
    use: 'Fahrprüfung: 17 Punkte des Pre-Drive-Checks, Bewertung, Critical Driving Errors.',
  },
  {
    title: 'Driving Performance Evaluation Score Sheet, Muster (DL 32)',
    url: 'https://www.dmv.ca.gov/portal/uploads/2020/05/Driving-Performance-Evaluation-Score-Sheet-Sample-.pdf',
    edition: 'DL 32 (REV. 5/2016)',
    use: 'Bestehenskriterien der Fahrprüfung (höchstens 15 Fehler, kein kritischer Fehler, höchstens 3 Fehler bei Punkten 9 bis 14).',
  },
];

export const PAGES: Source[] = [
  {
    title: 'Driver’s Licenses',
    url: 'https://www.dmv.ca.gov/portal/driver-licenses-identification-cards/driver-licenses-dl/',
    use: 'Ablauf für Inhaber eines ausländischen Führerscheins, drei Versuche, Begleitperson zur Fahrprüfung, vorläufiger Führerschein.',
  },
  {
    title: 'Learner’s Permits',
    url: 'https://www.dmv.ca.gov/portal/driver-licenses-identification-cards/learners-permits/',
    use: 'Bestehensgrenze 80 %, Test nicht nach 4:30 p.m., Mindestversicherung, Begleitperson mit ausländischem Führerschein.',
  },
  {
    title: 'Knowledge and Drive Tests Preparation',
    url: 'https://www.dmv.ca.gov/portal/driver-licenses-identification-cards/preparing-for-knowledge-and-drive-tests/',
    use: 'Aufbau der Antworten (eine richtig, zwei klar falsch), Aufbau der Fahrprüfung.',
  },
  {
    title: 'Licensing Fees',
    url: 'https://www.dmv.ca.gov/portal/driver-licenses-identification-cards/licensing-fees/',
    use: 'Gebühr Class C Erstantrag $46, Wiederholung Fahrprüfung $9, Servicegebühr bei Kartenzahlung 2,1 % im Büro und 1,95 % online.',
  },
  {
    title: 'Payments and Refunds',
    url: 'https://www.dmv.ca.gov/portal/customer-service/payments-refunds/',
    use: 'Servicegebühr bei Kartenzahlung ist nicht erstattbar.',
  },
  {
    title: 'Driver’s License / ID Card Application (eDL 44)',
    url: 'https://www.dmv.ca.gov/portal/driver-licenses-identification-cards/dl-id-online-app-edl-44/',
    use: 'Online-Antrag: Konto mit Zwei-Faktor, Dauer, Speicherung, Bestätigungsnummer, Upload der REAL ID Dokumente.',
  },
  {
    title: 'REAL ID und What Is REAL ID?',
    url: 'https://www.dmv.ca.gov/portal/driver-licenses-identification-cards/real-id/what-is-real-id/',
    use: 'Kennzeichnung, seit 7. Mai 2025 für Inlandsflüge und gesicherte Bundesgebäude nötig (oder z. B. Reisepass), sonst optional, ein Identitätsdokument, zwei Wohnsitznachweise, SSN im Antrag.',
  },
  {
    title: 'REAL ID Checklist',
    url: 'https://www.dmv.ca.gov/portal/driver-licenses-identification-cards/real-id/real-id-checklist/',
    use: 'Identitätsdokument für Nicht-US-Bürger: Pass mit gültigem Visum und I-94.',
  },
  {
    title: 'REAL ID Info: Non-U.S. Citizens',
    url: 'https://www.dmv.ca.gov/portal/driver-licenses-identification-cards/real-id/what-is-real-id/real-id-info-non-u-s-citizens/',
    use: 'Liste der Wohnsitznachweise, Ablauf der Karte mit dem Aufenthaltsdokument.',
  },
  {
    title: 'Limited Term for Legal Presence',
    url: 'https://www.dmv.ca.gov/portal/driver-licenses-identification-cards/limited-term-for-legal-presence/',
    use: 'Fristen 30 und 60 Tage, Prüfung durch USCIS, befristete Gültigkeit.',
  },
];

export const DATED: Source[] = [
  {
    title: 'Fast Facts FFDL 5: Requirements for a California Driver License',
    url: 'https://www.dmv.ca.gov/portal/file/fast-facts-5-requirements-for-a-california-drivers-license/',
    edition: 'REV. 6/2020',
    use: 'Ablauf im Büro, Touchscreen-Test in mehreren Sprachen, 10-Tage-Regel für neue Einwohner, damals SSN-Nachweis für REAL ID.',
  },
  {
    title: 'Residency Documents List',
    url: 'https://www.dmv.ca.gov/portal/file/residency-documents-list-pdf/',
    edition: 'NOV 2017',
    use: 'Kopien und Ausdrucke als Wohnsitznachweis erlaubt.',
  },
  {
    title: 'Evaluation of the Class C Driver License Written Knowledge Tests (RSS-06-221)',
    url: 'https://www.dmv.ca.gov/portal/file/evaluation-of-the-class-c-driver-license-written-knowledge-tests/',
    edition: 'Dezember 2006',
    use: 'Testlänge: 36 Fragen ab 18 Jahren (DL 5), 46 Fragen unter 18 (DL 5T); damals geltender Bestehensstandard höchstens 6 Fehler (DL 5) bzw. 8 Fehler (DL 5T).',
  },
  {
    title: 'Evaluation of the Class C Driver License Written Knowledge Tests (Masten)',
    url: 'https://www.dmv.ca.gov/portal/file/evaluation-of-the-class-c-driver-license-written-knowledge-tests-2/',
    edition: 'März 1999',
    use: 'Bestätigt das Format mit 36 und 46 Fragen.',
  },
];

/** German law, used only on the Deutschland vs. Kalifornien page. */
export const GERMAN: Source[] = [
  {
    title: 'Straßenverkehrs-Ordnung (StVO)',
    url: 'https://www.gesetze-im-internet.de/stvo_2013/',
    edition: 'abgerufen 4.12.2026',
    use: 'Deutsche Seite der Vergleichskarten: §§ 3, 5, 7, 8, 9, 11, 12, 16, 17, 18, 20, 21, 23, 25, 26, 37, 38, 39 und Anlage 2 (Zeichen 206, 237, 245, 272, 295).',
  },
  {
    title: 'Straßenverkehrsgesetz (StVG), §§ 24a und 24c',
    url: 'https://www.gesetze-im-internet.de/stvg/',
    edition: 'abgerufen 4.12.2026',
    use: '0,5-Promille-Grenze und Alkoholverbot in der Probezeit und unter 21 Jahren.',
  },
];

export const NOTES: string[] = [
  'Rangfolge bei Widersprüchen: Handbuch (6/2025) vor aktuellen dmv.ca.gov-Seiten vor älteren PDFs.',
  'Testlänge und Grenze: Auf den aktuellen DMV-Seiten steht nur die Bestehensgrenze von 80 %. 36 Fragen für Erwachsene (unter 18: 46) und höchstens 6 Fehler (unter 18: 8) stammen aus dem DMV-Bericht RSS-06-221 von 2006. Die Simulation verlangt deshalb 30 von 36, die Langform 38 von 46.',
  'Wiederholungsgebühr der Fahrprüfung: Die Gebührentabelle nennt $9, die Seite Driver’s Licenses noch $7. Angezeigt werden beide.',
  'SSN: FFDL 5 (2020) verlangte für REAL ID einen Nachweis der SSN; die aktuelle Übersicht DL 1010 E sagt „Card not required“ und „exceptions may apply“. Empfehlung trotzdem: Karte mitnehmen.',
  'DS-2019: steht nicht in der Liste der Identitätsdokumente, wird für J-1 aber als Statusnachweis zum Mitnehmen empfohlen.',
  'Nicht übernommen, weil im aktuellen Handbuch nicht belegt: eine „200 Fuß“-Regel für Schulbusse. Korrigiert: Fernlicht wird innerhalb von 500 Fuß vor Gegenverkehr abgeblendet (300 Fuß hinter einem Fahrzeug); 1.000 Fuß ist die Sichtweite, ab der Licht Pflicht ist.',
  'Die Verkehrszeichen sind eigene, vereinfachte Zeichnungen nach den Beschreibungen im Handbuch und dem US-Standard (MUTCD), keine Kopien.',
  'Die Übungsfragen sind eigene Formulierungen. Es wurden keine echten Prüfungsfragen oder DMV-Musterfragen kopiert.',
];
