// Topic catalog. Ids are stable: progress in localStorage is keyed on them.

export interface Topic {
  id: TopicId;
  /** German label shown in the UI. */
  de: string;
  /** Official English term, shown next to the German label. */
  en: string;
  /** One line describing what the topic covers (German). */
  blurb: string;
  /** Question id prefix used in the bank. */
  prefix: string;
}

export type TopicId =
  | 'right-of-way'
  | 'signals'
  | 'signs'
  | 'markings'
  | 'turns'
  | 'speed'
  | 'parking'
  | 'freeway'
  | 'sharing'
  | 'school'
  | 'railroad'
  | 'alcohol'
  | 'distraction'
  | 'occupants'
  | 'emergency'
  | 'collisions'
  | 'license'
  | 'lights'
  | 'conditions'
  | 'safe-driving';

export const TOPICS: readonly Topic[] = [
  { id: 'right-of-way', prefix: 'row', de: 'Vorfahrt und Kreuzungen', en: 'Right-of-Way', blurb: 'Wer zuerst fährt: Kreuzungen, 4-Way-Stops, Kreisverkehr, Fußgänger.' },
  { id: 'signals', prefix: 'sig', de: 'Ampeln', en: 'Traffic Signals', blurb: 'Rot, Gelb, Grün, Pfeile, blinkende Lichter und Fußgängersignale.' },
  { id: 'signs', prefix: 'sgn', de: 'Verkehrszeichen', en: 'Road Signs', blurb: 'Formen, Farben und Bedeutung der wichtigsten Schilder.' },
  { id: 'markings', prefix: 'mrk', de: 'Markierungen und Spuren', en: 'Lane Markings', blurb: 'Gelbe und weiße Linien, HOV, Linksabbiegespur, Radwege.' },
  { id: 'turns', prefix: 'trn', de: 'Abbiegen, Wenden, Überholen', en: 'Turns and Passing', blurb: 'Rechts und links abbiegen, U-Turn, Spurwechsel, Überholen.' },
  { id: 'speed', prefix: 'spd', de: 'Geschwindigkeit', en: 'Speed Limits', blurb: 'Basic Speed Law, 65, 55, 25 und 15 mph.' },
  { id: 'parking', prefix: 'prk', de: 'Parken', en: 'Parking', blurb: 'Bordsteinfarben, Parken am Hang, Abstände, Parkverbote.' },
  { id: 'freeway', prefix: 'fwy', de: 'Freeway', en: 'Freeways', blurb: 'Auffahren, Abfahren, Abstand, Panne auf dem Freeway.' },
  { id: 'sharing', prefix: 'shr', de: 'Andere Verkehrsteilnehmer', en: 'Sharing the Road', blurb: 'Radfahrer, Motorräder, Lkw, Busse, Straßenbahnen, Fußgänger.' },
  { id: 'school', prefix: 'sch', de: 'Schulbus und Schulzone', en: 'School Zones and Buses', blurb: 'Tempo 25 bei Schulen, Schulbus mit roten Blinklichtern.' },
  { id: 'railroad', prefix: 'rr', de: 'Bahnübergänge', en: 'Railroad Crossings', blurb: 'Tempo 15, 15 Fuß Abstand, liegengeblieben auf den Gleisen.' },
  { id: 'alcohol', prefix: 'alc', de: 'Alkohol und Drogen', en: 'Alcohol and Drugs', blurb: 'BAC-Grenzen, Implied Consent, Open Container, DUI.' },
  { id: 'distraction', prefix: 'dis', de: 'Handy und Ablenkung', en: 'Distracted Driving', blurb: 'Handy-Regeln, Freisprechen, Kopfhörer, Bildschirme.' },
  { id: 'occupants', prefix: 'occ', de: 'Gurte und Kindersitze', en: 'Seat Belts and Child Seats', blurb: 'Anschnallpflicht, Kindersitze, Airbag-Abstand.' },
  { id: 'emergency', prefix: 'emg', de: 'Einsatzfahrzeuge', en: 'Emergency Vehicles', blurb: 'Rechts ranfahren, Move Over, Polizeikontrolle.' },
  { id: 'collisions', prefix: 'col', de: 'Unfälle und Versicherung', en: 'Collisions and Insurance', blurb: 'Was nach einem Unfall zu tun ist, SR 1, Mindestversicherung.' },
  { id: 'license', prefix: 'lic', de: 'Regeln, Punkte, Fristen', en: 'Laws, Points and Deadlines', blurb: 'Punktesystem, Fristen, Ladung, Aufkleber, weitere Pflichten.' },
  { id: 'lights', prefix: 'lit', de: 'Licht, Blinker, Hupe', en: 'Lights and Signaling', blurb: 'Wann Licht an, Fernlicht abblenden, Blinken, Hupen.' },
  { id: 'conditions', prefix: 'cnd', de: 'Wetter und Notfälle', en: 'Road Conditions and Emergencies', blurb: 'Regen, Nebel, Schleudern, Aquaplaning, Reifenplatzer.' },
  { id: 'safe-driving', prefix: 'sfd', de: 'Sicher fahren', en: 'Safe Driving', blurb: 'Vorausschauen, 3-Sekunden-Regel, toter Winkel, Lenken.' },
] as const;

export const TOPIC_BY_ID: Record<TopicId, Topic> = Object.fromEntries(
  TOPICS.map((t) => [t.id, t]),
) as Record<TopicId, Topic>;

export const TOPIC_IDS = TOPICS.map((t) => t.id);
