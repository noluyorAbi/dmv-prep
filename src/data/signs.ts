// Road sign catalog. Shapes and meanings follow the California Driver's
// Handbook (DL 600, REV. 6/2025), Section 7 "Signs" unless noted.
// The artwork itself lives in src/lib/sign-svg.ts.

export type SignId =
  | 'stop'
  | 'yield'
  | 'do-not-enter'
  | 'wrong-way'
  | 'no-u-turn'
  | 'no-left-turn'
  | 'no-turn-on-red'
  | 'speed-limit-65'
  | 'speed-limit-25'
  | 'rr-advance'
  | 'rr-crossbuck'
  | 'school'
  | 'ped-xing'
  | 'bike-xing'
  | 'deer-xing'
  | 'slippery'
  | 'curve-right'
  | 'merge'
  | 'signal-ahead'
  | 'road-work'
  | 'slow-moving'
  | 'hazmat'
  | 'turnouts'
  | 'hov-lane'
  | 'disabled-parking';

export interface Sign {
  id: SignId;
  /** Name as it appears in English (the term used at the DMV). */
  en: string;
  /** German name. */
  de: string;
  /** Shape and color, German. */
  shape: string;
  /** What to do, German. */
  meaning: string;
  /** Handbook heading the meaning comes from. */
  ref: string;
}

export const SIGNS: readonly Sign[] = [
  {
    id: 'stop', en: 'STOP', de: 'Stoppschild',
    shape: 'Rotes Achteck (octagon) mit weißer Schrift',
    meaning: 'Vollständig anhalten: an der Haltelinie (limit line), sonst vor dem Fußgängerüberweg, sonst vor der Kreuzung. Dann in alle Richtungen schauen.',
    ref: 'Section 7: STOP Sign',
  },
  {
    id: 'yield', en: 'YIELD', de: 'Vorfahrt gewähren',
    shape: 'Rot-weißes, auf der Spitze stehendes Dreieck',
    meaning: 'Langsamer werden und bereit sein anzuhalten, um Fahrzeuge, Radfahrer und Fußgänger vorbeizulassen.',
    ref: 'Section 7: Red YIELD Sign',
  },
  {
    id: 'do-not-enter', en: 'DO NOT ENTER', de: 'Einfahrt verboten',
    shape: 'Rot-weißes Verbotsschild (regulatory sign)',
    meaning: 'Nicht in diese Straße oder Rampe einfahren. Steht oft an der falschen Seite von Einbahnstraßen und Abfahrten.',
    ref: 'Section 7: Red and White Regulatory Sign',
  },
  {
    id: 'wrong-way', en: 'WRONG WAY', de: 'Falsche Richtung',
    shape: 'Rotes Rechteck mit weißer Schrift',
    meaning: 'Du fährst gegen die Fahrtrichtung. Sobald es sicher ist: zurücksetzen oder wenden. Nachts leuchten die Fahrbahnreflektoren dann rot.',
    ref: 'Section 7: WRONG WAY Sign',
  },
  {
    id: 'no-u-turn', en: 'NO U-TURN', de: 'Wenden verboten',
    shape: 'Roter Kreis mit rotem Schrägstrich über einem U-Pfeil',
    meaning: 'Das Symbol im roten Kreis mit Schrägstrich zeigt, was verboten ist: hier das Wenden (U-turn).',
    ref: 'Section 7: Red Circle with a Red Line Through It',
  },
  {
    id: 'no-left-turn', en: 'NO LEFT TURN', de: 'Linksabbiegen verboten',
    shape: 'Roter Kreis mit rotem Schrägstrich über einem Linkspfeil',
    meaning: 'Linksabbiegen ist hier verboten. Roter Kreis mit Schrägstrich bedeutet immer: Das Gezeigte ist nicht erlaubt.',
    ref: 'Section 7: Red Circle with a Red Line Through It',
  },
  {
    id: 'no-turn-on-red', en: 'NO TURN ON RED', de: 'Kein Abbiegen bei Rot',
    shape: 'Weißes Rechteck mit schwarzer Schrift (Vorschriftzeichen)',
    meaning: 'Abbiegen bei Rot ist hier verboten. Ohne dieses Schild darfst du bei rotem Licht nach vollständigem Halt rechts abbiegen, wenn Fußgänger und Verkehr frei sind, bei rotem Pfeil aber nie.',
    ref: 'Section 6: Right Turn Against a Red Light',
  },
  {
    id: 'speed-limit-65', en: 'SPEED LIMIT 65', de: 'Höchstgeschwindigkeit 65',
    shape: 'Weißes Rechteck mit schwarzer Schrift',
    meaning: 'Höchstens 65 mph (ca. 105 km/h). Weiße Rechtecke zeigen Regeln, die du befolgen musst. Die Basic Speed Law gilt trotzdem: nie schneller als sicher.',
    ref: 'Section 7: White Rectangular Sign; Section 8: Manage Your Speed',
  },
  {
    id: 'speed-limit-25', en: 'SPEED LIMIT 25', de: 'Höchstgeschwindigkeit 25',
    shape: 'Weißes Rechteck mit schwarzer Schrift',
    meaning: 'Höchstens 25 mph (ca. 40 km/h). 25 mph gilt auch ohne Schild in Wohn- und Geschäftsvierteln (business or residential district).',
    ref: 'Section 7: Business or Residential Districts',
  },
  {
    id: 'rr-advance', en: 'RAILROAD CROSSING AHEAD', de: 'Bahnübergang voraus',
    shape: 'Rundes gelbes Schild mit schwarzem X und den Buchstaben R R',
    meaning: 'Ein Bahnübergang kommt. Schauen, hören, langsamer werden und bereit sein anzuhalten. Züge immer zuerst passieren lassen.',
    ref: 'Section 7: Yellow and Black Circular Sign or X-shaped Sign',
  },
  {
    id: 'rr-crossbuck', en: 'RAILROAD CROSSING', de: 'Bahnübergang (Andreaskreuz)',
    shape: 'X-förmiges Schild (crossbuck) mit der Aufschrift RAILROAD CROSSING',
    meaning: 'Hier kreuzen Gleise. Schauen, hören, langsamer werden und bereit sein anzuhalten. Mit einem Zug ist jederzeit und aus beiden Richtungen zu rechnen.',
    ref: 'Section 7: Yellow and Black Circular Sign or X-shaped Sign',
  },
  {
    id: 'school', en: 'SCHOOL', de: 'Schule',
    shape: 'Fünfeckiges Schild (5-sided) mit zwei Kindern',
    meaning: 'Du bist in der Nähe einer Schule. Langsam fahren und für Kinder am Fußgängerüberweg anhalten.',
    ref: 'Section 7: 5-sided Sign',
  },
  {
    id: 'ped-xing', en: 'PEDESTRIAN CROSSING', de: 'Fußgängerüberweg',
    shape: 'Rautenförmiges Warnschild (diamond) mit Fußgänger',
    meaning: 'Warnung vor Fußgängern, die die Straße queren. Langsamer werden und bereit sein anzuhalten.',
    ref: 'Section 7: Warning Signs',
  },
  {
    id: 'bike-xing', en: 'BICYCLE CROSSING', de: 'Radfahrer',
    shape: 'Rautenförmiges Warnschild mit Fahrrad',
    meaning: 'Warnung vor Radfahrern. Rechne mit Radfahrern auf der Fahrbahn und halte beim Überholen mindestens 3 Fuß (ca. 0,9 m) Abstand.',
    ref: 'Section 7: Warning Signs; Passing a Bicyclist',
  },
  {
    id: 'deer-xing', en: 'DEER CROSSING', de: 'Wildwechsel',
    shape: 'Rautenförmiges Warnschild mit Tier',
    meaning: 'Achte auf Tiere auf oder neben der Straße. Wenn Tiere in der Nähe sind: langsamer werden oder anhalten.',
    ref: 'Section 7: Near Animals',
  },
  {
    id: 'slippery', en: 'SLIPPERY WHEN WET', de: 'Schleudergefahr bei Nässe',
    shape: 'Rautenförmiges Warnschild mit schleuderndem Auto',
    meaning: 'Diese Fahrbahn wird bei Nässe besonders glatt. Langsamer fahren und mehr Abstand halten.',
    ref: 'Section 8: Slippery Roads',
  },
  {
    id: 'curve-right', en: 'CURVE AHEAD', de: 'Kurve voraus',
    shape: 'Rautenförmiges Warnschild mit gebogenem Pfeil',
    meaning: 'Eine Kurve kommt. Vor der Kurve abbremsen, nicht erst darin.',
    ref: 'Section 7: Diamond-shaped Sign; Section 8: Skids',
  },
  {
    id: 'merge', en: 'MERGING TRAFFIC', de: 'Einfädelnder Verkehr',
    shape: 'Rautenförmiges Warnschild mit zwei zusammenlaufenden Linien',
    meaning: 'Von der Seite fädelt Verkehr ein. Platz lassen und auf Lücken achten.',
    ref: 'Section 7: Diamond-shaped Sign',
  },
  {
    id: 'signal-ahead', en: 'SIGNAL AHEAD', de: 'Ampel voraus',
    shape: 'Rautenförmiges Warnschild mit Ampel',
    meaning: 'Eine Ampel kommt, die du eventuell noch nicht siehst. Bereit sein anzuhalten.',
    ref: 'Section 7: Diamond-shaped Sign',
  },
  {
    id: 'road-work', en: 'ROAD WORK AHEAD', de: 'Baustelle voraus',
    shape: 'Orangefarbenes Rautenschild',
    meaning: 'Arbeitsstelle voraus: langsamer fahren, mehr Abstand, mit plötzlichem Bremsen rechnen. Bußgelder verdoppeln sich, wenn Arbeiter anwesend sind.',
    ref: 'Section 7: Road Workers and Work Zones',
  },
  {
    id: 'slow-moving', en: 'SLOW-MOVING VEHICLE', de: 'Langsames Fahrzeug',
    shape: 'Orange-rotes Dreieck am Heck eines Fahrzeugs',
    meaning: 'Dieses Fahrzeug fährt meist 25 mph oder langsamer. Geschwindigkeit anpassen.',
    ref: 'Section 7: Slow-moving Vehicles',
  },
  {
    id: 'hazmat', en: 'HAZARDOUS LOAD PLACARD', de: 'Gefahrgut-Kennzeichnung',
    shape: 'Rautenförmige Tafel an einem Lkw',
    meaning: 'Die Ladung kann gefährlich sein (z. B. Gas, Sprengstoff). Solche Fahrzeuge müssen vor Bahnübergängen anhalten.',
    ref: 'Section 7: Vehicles with Hazardous Loads',
  },
  {
    id: 'turnouts', en: 'SLOWER TRAFFIC USE TURNOUTS', de: 'Langsamer Verkehr: Ausweichstellen nutzen',
    shape: 'Weißes Rechteck mit schwarzer Schrift',
    meaning: 'Wer langsam fährt, nutzt die Ausweichstelle (turnout). Pflicht auf zweispurigen Straßen, wenn Überholen unsicher ist und 5 oder mehr Fahrzeuge folgen.',
    ref: 'Section 6: Turnout Areas or Lanes',
  },
  {
    id: 'hov-lane', en: 'CARPOOL LANE', de: 'Fahrgemeinschaftsspur (HOV)',
    shape: 'Weißes Schild, oben schwarzes Feld mit weißer Raute (diamond), darunter schwarze Schrift',
    meaning: 'Spur für Fahrgemeinschaften (HOV). Schilder nennen die Mindestzahl an Personen und die Uhrzeiten. Die Fahrbahn trägt eine Raute und die Worte Carpool Lane.',
    ref: 'Section 6: Carpool/High-Occupancy Vehicle (HOV) Lanes',
  },
  {
    id: 'disabled-parking', en: 'DISABLED PERSON PARKING', de: 'Behindertenparkplatz',
    shape: 'Blaues Schild mit Rollstuhlsymbol',
    meaning: 'Nur für Menschen mit Behinderung oder deren Fahrer mit Sonderausweis (placard) oder Sonderkennzeichen. Gilt auch für blau markierte Bordsteine.',
    ref: 'Section 6: Parking at Colored Curbs',
  },
] as const;

export const SIGN_BY_ID: Record<SignId, Sign> = Object.fromEntries(
  SIGNS.map((s) => [s.id, s]),
) as Record<SignId, Sign>;

export const SIGN_IDS = SIGNS.map((s) => s.id);
