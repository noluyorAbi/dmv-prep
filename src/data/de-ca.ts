// Deutschland vs. Kalifornien: rules that trip up drivers with a German licence.
// CA side: California Driver's Handbook DL 600 (REV. 6/2025). DE side: StVO (stvo_2013) and StVG
// on gesetze-im-internet.de, fetched 2026-12-04. Every statement has a verbatim evidence quote
// (kept private); the cards paraphrase in German and link the paragraph or handbook section.

import type { SceneId } from '../lib/scenes';

/** Question tag for the practice filter. Questions carry it in src/data/questions/*.json. */
export const DE_CA_TAG = 'de-vs-ca';

export type GroupId = 'kreuzung' | 'abbiegen' | 'tempo' | 'bus' | 'parken' | 'regeln';

export const GROUPS: readonly { id: GroupId; title: string }[] = [
  { id: 'kreuzung', title: 'Kreuzungen und Vorfahrt' },
  { id: 'abbiegen', title: 'Ampel, Abbiegen, Wenden' },
  { id: 'tempo', title: 'Tempo, Überholen, Freeway' },
  { id: 'bus', title: 'Schulbus und Einsatzfahrzeuge' },
  { id: 'parken', title: 'Parken, Licht, Hupe' },
  { id: 'regeln', title: 'Alkohol, Handy, Kinder' },
];

export interface StatuteRef {
  label: string;
  url: string;
}

export interface HandbookRef {
  section: string;
  heading: string;
  /** slug of the handbook page on dmv.ca.gov */
  page: string;
}

export interface Side<R> {
  /** the rule in a few words, shown side by side */
  short: string;
  /** one to three sentences (may contain <span lang="en">) */
  text: string;
  refs: R[];
}

export interface DeCaCard {
  id: string;
  group: GroupId;
  title: string;
  /** official English term */
  en: string;
  /** 'anders' = different rule, 'aehnlich' = close to the German rule */
  kind: 'anders' | 'aehnlich';
  de: Side<StatuteRef>;
  ca: Side<HandbookRef>;
  /** takeaway for the test */
  tip: string;
  /** related question ids, all tagged de-vs-ca */
  questions: string[];
  /** illustration or animated explainer */
  scene?: SceneId;
}

const STVO = (para: string) => `https://www.gesetze-im-internet.de/stvo_2013/${para}.html`;
const stvo = (label: string, para: string): StatuteRef => ({ label, url: STVO(para) });
const stvg = (label: string, para: string): StatuteRef => ({ label, url: `https://www.gesetze-im-internet.de/stvg/${para}.html` });

const S5 = 'Section 5: An Introduction to Driving';
const S6 = 'Section 6: Navigating the Roads';
const S7 = 'Section 7: Laws and Rules of the Road';
const S8 = 'Section 8: Safe Driving';
const S9 = 'Section 9: Alcohol and Drugs';
const hb = (section: string, heading: string, page: string): HandbookRef => ({ section, heading, page });

export function handbookUrl(ref: HandbookRef): string {
  return `https://www.dmv.ca.gov/portal/handbook/california-driver-handbook/${ref.page}/`;
}

export const CARDS: readonly DeCaCard[] = [
  // Kreuzungen und Vorfahrt
  {
    id: 'kreuzung-ohne-schilder',
    group: 'kreuzung',
    title: 'Kreuzung ohne Schilder',
    en: 'Intersections without STOP or YIELD signs',
    kind: 'anders',
    de: {
      short: 'Rechts vor links',
      text: 'An Kreuzungen und Einmündungen ohne Schilder hat Vorfahrt, wer von rechts kommt. Es zählt nur die Richtung, nicht wer zuerst da war.',
      refs: [stvo('§ 8 Abs. 1 StVO', '__8')],
    },
    ca: {
      short: 'Wer zuerst kommt, fährt zuerst',
      text: 'Wer zuerst an der Kreuzung ankommt, hat Vorfahrt (<span lang="en">right-of-way</span>). Erst wenn zwei gleichzeitig ankommen, fährt der von rechts zuerst.',
      refs: [hb(S7, 'Intersections', 'laws-and-rules-of-the-road')],
    },
    tip: 'Kommt von links ein Auto früher an, lässt du es zuerst fahren, auch wenn du von rechts kommst.',
    questions: ['row-01'],
    scene: 'uncontrolled',
  },
  {
    id: 't-kreuzung',
    group: 'kreuzung',
    title: 'T-Kreuzung ohne Schilder',
    en: 'T intersections without STOP or YIELD signs',
    kind: 'anders',
    de: {
      short: 'Auch hier rechts vor links',
      text: 'Rechts vor links gilt auch an Einmündungen. Kommt jemand von rechts aus der einmündenden Straße, wartest du auf der durchgehenden Straße.',
      refs: [stvo('§ 8 Abs. 1 StVO', '__8')],
    },
    ca: {
      short: 'Die durchgehende Straße hat Vorrang',
      text: 'Ohne STOP- oder YIELD-Schild haben Autos, Radfahrer und Fußgänger auf der durchgehenden Straße (<span lang="en">through road</span>) Vorfahrt. Wer aus der endenden Straße kommt, wartet.',
      refs: [hb(S7, 'Intersections', 'laws-and-rules-of-the-road')],
    },
    tip: 'Endet deine Straße an einer T-Kreuzung, wartest du, egal von welcher Seite der Verkehr kommt.',
    questions: ['row-03'],
    scene: 't-intersection',
  },
  {
    id: 'four-way-stop',
    group: 'kreuzung',
    title: '4-Way-Stop',
    en: 'STOP signs on all four corners',
    kind: 'anders',
    de: {
      short: 'Halten, dann Vorfahrt gewähren',
      text: 'Ein Stoppschild (Zeichen 206) heißt: anhalten und Vorfahrt gewähren. Eine Reihenfolge nach der Ankunft kennt die StVO an Kreuzungen nicht.',
      refs: [stvo('Anlage 2 StVO, Zeichen 206', 'anlage_2'), stvo('§ 8 Abs. 1 StVO', '__8')],
    },
    ca: {
      short: 'Reihenfolge der Ankunft',
      text: 'Steht an allen vier Ecken ein STOP-Schild, hält jeder zuerst vollständig an. Dann fährt, wer zuerst angehalten hat. Kommen zwei gleichzeitig an, fährt der von rechts zuerst.',
      refs: [hb(S7, 'Intersections', 'laws-and-rules-of-the-road')],
    },
    tip: 'Merk dir beim Heranfahren, wer vor dir angehalten hat. Diese Autos fahren vor dir.',
    questions: ['row-13', 'row-02'],
    scene: 'four-way-stop',
  },
  {
    id: 'fussgaenger',
    group: 'kreuzung',
    title: 'Fußgänger am Überweg',
    en: 'Crosswalks',
    kind: 'anders',
    de: {
      short: 'Vorrang am Zebrastreifen',
      text: 'Am Zebrastreifen (Fußgängerüberweg, Zeichen 293) lässt du Fußgänger über die Straße und überholst dort nicht. Beim Abbiegen nimmst du auf Fußgänger besondere Rücksicht und wartest, wenn nötig. Anderswo überqueren Fußgänger die Fahrbahn unter Beachtung des Fahrzeugverkehrs.',
      refs: [stvo('§ 26 Abs. 1 und 3 StVO', '__26'), stvo('§ 9 Abs. 3 StVO', '__9'), stvo('§ 25 Abs. 3 StVO', '__25')],
    },
    ca: {
      short: 'Vorrang auch ohne Markierung',
      text: 'Fußgänger haben Vorrang in markierten und unmarkierten Überwegen (<span lang="en">marked or unmarked crosswalks</span>). Nicht jeder Überweg ist markiert. Gibt es eine Haltelinie (<span lang="en">limit line</span>), hältst du dort. Hält ein Auto vor einem Überweg, überholst du es nicht: Es kann einen Fußgänger verdecken.',
      refs: [hb(S7, 'Crosswalks', 'laws-and-rules-of-the-road'), hb(S7, 'Pedestrians', 'laws-and-rules-of-the-road')],
    },
    tip: 'Ein Überweg kann auch ohne weiße Streifen da sein. Wer darin geht, hat Vorrang.',
    questions: ['row-08', 'row-09'],
  },

  // Ampel, Abbiegen, Wenden
  {
    id: 'rechts-bei-rot',
    group: 'abbiegen',
    title: 'Rechts abbiegen bei Rot',
    en: 'Right turn against a red light',
    kind: 'anders',
    de: {
      short: 'Nur mit Grünpfeil-Schild',
      text: 'Bei Rot darfst du nur rechts abbiegen, wenn neben der Ampel das Grünpfeil-Schild hängt, und erst nach dem Anhalten.',
      refs: [stvo('§ 37 Abs. 2 Nr. 1 StVO', '__37')],
    },
    ca: {
      short: 'Erlaubt nach vollem Halt',
      text: 'Rechts abbiegen bei Rot ist erlaubt: vollständig an der Haltelinie anhalten, Fußgänger durchlassen, abbiegen wenn frei. Verboten nur mit dem Schild NO TURN ON RED und bei rotem Pfeil (<span lang="en">red arrow</span>).',
      refs: [hb(S6, 'Right Turn Against a Red Light', 'navigating-the-roads'), hb(S7, 'Solid Red Light', 'laws-and-rules-of-the-road')],
    },
    tip: 'Rotes Licht: halten, schauen, dann rechts abbiegen. Roter Pfeil: stehen bleiben, bis es grün wird.',
    questions: ['trn-02', 'sig-01'],
    scene: 'right-on-red',
  },
  {
    id: 'links-bei-rot',
    group: 'abbiegen',
    title: 'Links abbiegen bei Rot',
    en: 'Left turn against a red light',
    kind: 'anders',
    de: {
      short: 'Nicht erlaubt',
      text: 'Rot heißt Halt vor der Kreuzung. Die einzige Ausnahme, der Grünpfeil, gilt nur für das Abbiegen nach rechts.',
      refs: [stvo('§ 37 Abs. 2 Nr. 1 StVO', '__37')],
    },
    ca: {
      short: 'Von Einbahn- in Einbahnstraße',
      text: 'Von einer Einbahnstraße in eine andere Einbahnstraße darfst du bei Rot links abbiegen, wenn kein Schild es verbietet. Du hältst zuerst an und lässt Autos, Fußgänger und Radfahrer mit Grün vor.',
      refs: [hb(S6, 'Left Turn Against a Red Light', 'navigating-the-roads')],
    },
    tip: 'Nur von Einbahnstraße in Einbahnstraße. In allen anderen Fällen wartest du bei Rot.',
    questions: ['trn-07'],
  },
  {
    id: 'radweg-abbiegen',
    group: 'abbiegen',
    title: 'Rechts abbiegen mit Radstreifen',
    en: 'Right turns with a bike lane',
    kind: 'anders',
    de: {
      short: 'Spur halten, Radfahrer durchlassen',
      text: 'Beim Abbiegen lässt du Radfahrer durchfahren, die neben dir geradeaus fahren. Einen Radweg mit Zeichen 237 darf anderer Verkehr nicht benutzen.',
      refs: [stvo('§ 9 Abs. 3 StVO', '__9'), stvo('Anlage 2 StVO, Zeichen 237', 'anlage_2')],
    },
    ca: {
      short: 'Vorher in den Radstreifen',
      text: 'Zum Rechtsabbiegen fährst du höchstens 200 Fuß (ca. 60 m) vorher in den Radstreifen (<span lang="en">bike lane</span>), hinter Radfahrern und erst nach dem Blick in den toten Winkel.',
      refs: [hb(S6, 'Right Turns', 'navigating-the-roads'), hb(S7, 'Passing a Bicyclist', 'laws-and-rules-of-the-road-cont1')],
    },
    tip: 'Beim Rechtsabbiegen: blinken, Schulterblick, höchstens 200 Fuß vorher hinter dem Radfahrer in den Radstreifen, dann abbiegen.',
    questions: ['mrk-12'],
    scene: 'bike-lane',
  },
  {
    id: 'wenden',
    group: 'abbiegen',
    title: 'Wenden (U-Turn)',
    en: 'U-turns',
    kind: 'anders',
    de: {
      short: 'Ohne Gefährdung, nicht über durchgezogene Linien',
      text: 'Wenden musst du so, dass eine Gefährdung anderer ausgeschlossen ist. Verboten ist es bei Zeichen 272, über eine durchgezogene Linie (Zeichen 295) und auf Autobahnen und Kraftfahrstraßen.',
      refs: [stvo('§ 9 Abs. 5 StVO', '__9'), stvo('Anlage 2 StVO, Zeichen 272 und 295', 'anlage_2'), stvo('§ 18 Abs. 7 StVO', '__18')],
    },
    ca: {
      short: 'Feste Regeln für wo und wann',
      text: 'Erlaubt etwa über eine doppelte gelbe Linie hinweg, an einer Kreuzung bei Grün (ohne Schild NO U-TURN) und im Wohngebiet, wenn innerhalb von 200 Fuß (ca. 60 m) kein Fahrzeug kommt. Verboten unter anderem auf Einbahnstraßen, an Bahnübergängen und wenn du keine 200 Fuß in jede Richtung siehst.',
      refs: [hb(S6, 'U-TURN', 'navigating-the-roads')],
    },
    tip: 'Zweimal 200 Fuß: so weit musst du in jede Richtung sehen, und so weit darf im Wohngebiet kein Auto kommen.',
    questions: ['trn-08', 'trn-09'],
  },

  // Tempo, Überholen, Freeway
  {
    id: 'tempolimits',
    group: 'tempo',
    title: 'Tempolimits',
    en: 'Speed limits and the Basic Speed Law',
    kind: 'anders',
    de: {
      short: '50 / 100 km/h, Autobahn ohne Limit',
      text: 'Innerorts 50 km/h, außerorts 100 km/h für Pkw. Auf Autobahnen gilt diese Grenze nicht. Immer gilt: nur so schnell, dass du dein Auto ständig beherrschst.',
      refs: [stvo('§ 3 Abs. 1 und 3 StVO', '__3')],
    },
    ca: {
      short: '65, 55 und 25 mph',
      text: 'Meist höchstens 65 mph (ca. 105 km/h) auf Highways. 55 mph (ca. 89 km/h) gelten auf Highways mit je einer Spur pro Richtung ohne Mitteltrennung sowie für alle Fahrzeuge mit Anhänger. 25 mph (ca. 40 km/h) gelten in Wohn- und Geschäftsvierteln. Über allem steht die <span lang="en">Basic Speed Law</span>: nie schneller, als es die Bedingungen sicher erlauben.',
      refs: [hb(S8, 'Manage Your Speed', 'safe-driving-cont2'), hb(S7, 'Business or Residential Districts', 'laws-and-rules-of-the-road-cont1')],
    },
    tip: 'Der Test fragt in mph. Das Schild ist ein Höchstwert: Bei Regen oder dichtem Verkehr fährst du langsamer.',
    questions: ['spd-02', 'spd-03', 'spd-05'],
  },
  {
    id: 'rechts-ueberholen',
    group: 'tempo',
    title: 'Rechts überholen',
    en: 'Passing on the right',
    kind: 'anders',
    de: {
      short: 'Überholt wird links',
      text: 'Überholt wird links. Rechts vorbei nur in Ausnahmen, etwa wenn links eine Schlange steht oder langsam fährt, und dann nur wenig schneller und mit äußerster Vorsicht.',
      refs: [stvo('§ 5 Abs. 1 StVO', '__5'), stvo('§ 7 Abs. 2a StVO', '__7')],
    },
    ca: {
      short: 'Erlaubt bei 2 oder mehr Spuren',
      text: 'Rechts überholen ist erlaubt auf offenen Highways mit zwei oder mehr Spuren in deine Richtung, auf Einbahnstraßen und wenn der Vordermann links abbiegt. Nie neben die befestigte Fahrbahn ausweichen.',
      refs: [hb(S6, 'How to Pass', 'navigating-the-roads')],
    },
    tip: 'Auf dem Freeway wirst du auch rechts überholt. Vor jedem Spurwechsel: Spiegel und Schulterblick.',
    questions: ['trn-12'],
  },
  {
    id: 'einfaedeln',
    group: 'tempo',
    title: 'Auf den Freeway auffahren',
    en: 'Merging onto a highway',
    kind: 'aehnlich',
    de: {
      short: 'Durchgehender Verkehr hat Vorfahrt',
      text: 'Auf Autobahnen und Kraftfahrstraßen hat der Verkehr auf der durchgehenden Fahrbahn Vorfahrt. Auf Einfädelungsstreifen ist schon das Halten unzulässig.',
      refs: [stvo('§ 18 Abs. 3 StVO', '__18'), stvo('§ 12 Abs. 1 StVO', '__12')],
    },
    ca: {
      short: 'Gleiches Prinzip',
      text: 'Der Verkehr auf dem Highway hat Vorrang. Auf der Auffahrt (<span lang="en">on-ramp</span>) bringst du dein Auto auf oder nahe an das Tempo des Verkehrs und fädelst ein, sobald es sicher ist. Anhalten nur, wenn es absolut nötig ist. Bist du schon auf dem Highway, machst du Autos auf der Auffahrt Platz, auch wenn du Vorrang hast.',
      refs: [hb(S6, 'Merging', 'navigating-the-roads'), hb(S8, 'Know What is At Your Side', 'safe-driving')],
    },
    tip: 'Wie zu Hause: auf der Auffahrt beschleunigen, Lücke suchen, einfädeln. Stehen bleiben nur im Notfall.',
    questions: ['fwy-01', 'fwy-02'],
    scene: 'freeway-merge',
  },
  {
    id: 'carpool',
    group: 'tempo',
    title: 'Fahrgemeinschaftsspur (Carpool)',
    en: 'Carpool/High-Occupancy Vehicle (HOV) lanes',
    kind: 'anders',
    de: {
      short: 'Busspur, Freigaben per Zusatzzeichen',
      text: 'Bekannt sind Busspuren (Zeichen 245). Andere Fahrzeuge als Linien- und Schulbusse dürfen sie nur nutzen, wenn ein Zusatzzeichen es erlaubt, etwa Taxis, Radfahrer oder Elektroautos. Für Pkw mit mindestens drei Personen kennt die StVO ein eigenes Sinnbild (mehrfach besetzte Pkw).',
      refs: [stvo('Anlage 2 StVO, Zeichen 245', 'anlage_2'), stvo('§ 39 Abs. 7 StVO', '__39')],
    },
    ca: {
      short: 'Spur für Fahrgemeinschaften',
      text: 'Die HOV-Spur, mit einer Raute (<span lang="en">diamond</span>) markiert, ist für Fahrgemeinschaften, Busse, Motorräder und emissionsarme oder emissionsfreie Fahrzeuge mit DMV-Plakette (<span lang="en">decal</span>). Schilder nennen die Mindestzahl an Personen und die Uhrzeiten. Doppelte durchgezogene weiße Linien überfährst du nie.',
      refs: [hb(S6, 'Carpool/High-Occupancy Vehicle (HOV) Lanes', 'navigating-the-roads'), hb(S6, 'Double Solid White Lines', 'navigating-the-roads')],
    },
    tip: 'Allein im Auto? Dann ist die Rautenspur zu den angegebenen Zeiten nicht für dich, außer dein emissionsarmes oder emissionsfreies Auto trägt die DMV-Plakette.',
    questions: ['mrk-09'],
    scene: 'hov',
  },
  {
    id: 'radfahrer-ueberholen',
    group: 'tempo',
    title: 'Radfahrer überholen',
    en: 'Passing a bicyclist',
    kind: 'anders',
    de: {
      short: '1,5 m innerorts, 2 m außerorts',
      text: 'Überholst du mit dem Auto Radfahrer oder Fußgänger, hältst du innerorts mindestens 1,5 m und außerorts mindestens 2 m Seitenabstand.',
      refs: [stvo('§ 5 Abs. 4 StVO', '__5')],
    },
    ca: {
      short: 'Mindestens 3 Fuß (ca. 0,9 m)',
      text: 'Mindestens 3 Fuß Abstand zum Radfahrer. Geht das nicht, überholst du erst, wenn genug Platz ist.',
      refs: [hb(S7, 'Passing a Bicyclist', 'laws-and-rules-of-the-road-cont1')],
    },
    tip: 'Im Test ist die Zahl 3 feet gefragt. Mehr Abstand darfst du natürlich immer lassen.',
    questions: ['shr-09'],
  },

  // Schulbus und Einsatzfahrzeuge
  {
    id: 'schulbus',
    group: 'bus',
    title: 'Schulbus mit roten Blinklichtern',
    en: 'School buses',
    kind: 'anders',
    de: {
      short: 'Schrittgeschwindigkeit',
      text: 'Hält ein Schulbus mit Warnblinklicht an der Haltestelle, fährst du nur mit Schrittgeschwindigkeit vorbei, auch im Gegenverkehr auf derselben Fahrbahn. Fährt er mit Warnblinklicht auf die Haltestelle zu, darfst du ihn nicht überholen.',
      refs: [stvo('§ 20 Abs. 3 und 4 StVO', '__20')],
    },
    ca: {
      short: 'Anhalten, aus beiden Richtungen',
      text: 'Blinken die roten Lichter, hältst du aus beiden Richtungen an, bis die Kinder über die Straße sind und die Lichter aus sind. Nur wenn der Bus auf der anderen Seite eines geteilten Highways oder eines Highways mit zwei oder mehr Spuren je Richtung steht, musst du nicht halten. Strafe: bis zu 1.000 Dollar.',
      refs: [hb(S7, 'Around Children', 'laws-and-rules-of-the-road-cont1')],
    },
    tip: 'Rote Lichter am Schulbus heißen anhalten, nicht langsam vorbei. Gelbe Lichter heißen: langsamer werden und bereit sein zu halten.',
    questions: ['sch-05', 'sch-06', 'sch-07'],
    scene: 'school-bus',
  },
  {
    id: 'einsatzfahrzeuge',
    group: 'bus',
    title: 'Einsatzfahrzeuge mit Sirene',
    en: 'Emergency vehicles',
    kind: 'anders',
    de: {
      short: 'Freie Bahn, Rettungsgasse',
      text: 'Bei Blaulicht mit Einsatzhorn schaffst du sofort freie Bahn. Stockt der Verkehr auf der Autobahn oder einer Außerortsstraße mit zwei oder mehr Spuren je Richtung, bildest du die Rettungsgasse zwischen der linken Spur und der Spur daneben.',
      refs: [stvo('§ 38 Abs. 1 StVO', '__38'), stvo('§ 11 Abs. 2 StVO', '__11')],
    },
    ca: {
      short: 'Rechts ranfahren und halten',
      text: 'Bei Sirene und roten Lichtern fährst du an den rechten Fahrbahnrand und hältst, bis die Einsatzfahrzeuge vorbei sind. Bist du gerade in einer Kreuzung, fährst du erst hindurch und hältst dann rechts. An stehenden Einsatzfahrzeugen, Abschleppwagen und Straßenbaufahrzeugen mit Warnlicht wechselst du die Spur und fährst langsamer (<span lang="en">Move Over and Slow Down</span>).',
      refs: [hb(S7, 'Emergency Vehicles', 'laws-and-rules-of-the-road-cont1'), hb(S7, 'Move Over and Slow Down', 'laws-and-rules-of-the-road-cont1')],
    },
    tip: 'Sirene hinter dir: an den rechten Rand und anhalten, bis alle Einsatzfahrzeuge vorbei sind. In einer Kreuzung hältst du nicht an, sondern fährst erst hindurch.',
    questions: ['emg-01', 'emg-04'],
    scene: 'emergency',
  },

  // Parken, Licht, Hupe
  {
    id: 'bordsteinfarben',
    group: 'parken',
    title: 'Farbige Bordsteine',
    en: 'Parking at colored curbs',
    kind: 'anders',
    de: {
      short: 'Schilder und feste Abstände',
      text: 'Das Parken regeln Schilder, Markierungen und feste Abstände, zum Beispiel kein Parken bis 5 m vor und hinter Kreuzungen und Einmündungen und nicht vor Bordsteinabsenkungen.',
      refs: [stvo('§ 12 Abs. 3 StVO', '__12')],
    },
    ca: {
      short: 'Die Farbe ist die Regel',
      text: 'Rot: nicht halten, nicht parken. Gelb: Fahrgäste ein- und aussteigen lassen oder Fracht be- und entladen, nicht länger als angegeben. Weiß: nur kurz zum Ein- und Aussteigen. Grün: Parken für begrenzte Zeit. Blau: nur mit Ausweis oder Kennzeichen für Menschen mit Behinderung.',
      refs: [hb(S6, 'Parking at Colored Curbs', 'navigating-the-roads-cont1')],
    },
    tip: 'Fünf Farben, fünf Regeln: Rot, Gelb, Weiß, Grün, Blau. Lern sie als Paar aus Farbe und Erlaubnis.',
    questions: ['prk-01', 'prk-02', 'prk-03'],
    scene: 'curbs',
  },
  {
    id: 'licht-regen',
    group: 'parken',
    title: 'Licht bei Regen',
    en: 'Headlights in adverse weather',
    kind: 'anders',
    de: {
      short: 'Bei erheblicher Sichtbehinderung',
      text: 'Behindern Nebel, Schnee oder Regen die Sicht erheblich, fährst du auch am Tag mit Abblendlicht.',
      refs: [stvo('§ 17 Abs. 3 StVO', '__17')],
    },
    ca: {
      short: 'Scheibenwischer an, Licht an',
      text: 'Brauchst du wegen Nebel, Regen oder Schnee die Scheibenwischer, musst du das Abblendlicht (<span lang="en">low-beam headlights</span>) einschalten.',
      refs: [hb(S5, 'Using Your Headlights', 'introduction-to-driving')],
    },
    tip: 'Auch leichter Regen am Tag zählt: Laufen die Scheibenwischer, ist das Abblendlicht an.',
    questions: ['lit-03'],
  },
  {
    id: 'hupe',
    group: 'parken',
    title: 'Hupe',
    en: 'Using your horn',
    kind: 'aehnlich',
    de: {
      short: 'Nur bei Gefahr oder außerorts beim Überholen',
      text: 'Hupen darfst du nur, wenn du dich oder andere gefährdet siehst, oder außerorts beim Überholen.',
      refs: [stvo('§ 16 Abs. 1 StVO', '__16')],
    },
    ca: {
      short: 'Um aufmerksam zu machen oder zu warnen',
      text: 'Mit der Hupe zeigst du anderen, dass du da bist, oder warnst vor einer Gefahr, etwa um einen Unfall zu vermeiden oder auf engen Bergstraßen ohne 200 Fuß Sicht. Einen blinden Fußgänger hupst du nie an.',
      refs: [hb(S5, 'Using Your Horn', 'introduction-to-driving'), hb(S7, 'Pedestrians who are Blind', 'laws-and-rules-of-the-road')],
    },
    tip: 'Enge Bergstraße, weniger als 200 Fuß Sicht: kurz hupen, um den Gegenverkehr zu warnen.',
    questions: ['lit-08'],
  },

  // Alkohol, Handy, Kinder
  {
    id: 'alkohol',
    group: 'regeln',
    title: 'Alkohol am Steuer',
    en: 'Blood Alcohol Concentration (BAC) limits',
    kind: 'anders',
    de: {
      short: '0,5 Promille, Probezeit und unter 21: Alkoholverbot',
      text: 'Ab 0,5 Promille (0.05 %) Blutalkohol ist Fahren eine Ordnungswidrigkeit. In der Probezeit und unter 21 Jahren gilt ein Alkoholverbot.',
      refs: [stvg('§ 24a Abs. 1 StVG', '__24a'), stvg('§ 24c Abs. 1 StVG', '__24c')],
    },
    ca: {
      short: '0.08 %, unter 21: 0.01 %',
      text: 'Ab 21 Jahren gilt 0.08 % (0,8 Promille), unter 21 schon 0.01 % (0,1 Promille). Auch darunter ist Fahren nicht sicher, und wer beeinträchtigt ist, kann auch ohne BAC-Messung wegen DUI verurteilt werden.',
      refs: [hb(S9, 'Blood Alcohol Concentration (BAC) Limits', 'alcohol-and-drugs')],
    },
    tip: 'Achtung Einheit: In den USA steht der Wert in Prozent. 0.08 % sind 0,8 Promille, nicht 0,08.',
    questions: ['alc-02', 'alc-03'],
  },
  {
    id: 'handy',
    group: 'regeln',
    title: 'Handy am Steuer',
    en: 'Cell phones and texting',
    kind: 'anders',
    de: {
      short: 'Nicht aufnehmen, nicht halten',
      text: 'Beim Fahren nimmst du das Handy nicht in die Hand. Erlaubt sind Sprachsteuerung und Vorlesefunktion oder ein kurzer, angepasster Blick auf das Gerät.',
      refs: [stvo('§ 23 Abs. 1a StVO', '__23')],
    },
    ca: {
      short: 'Freihändig, Handy in der Halterung',
      text: 'Ein Handy in der Hand ist beim Fahren verboten. Erwachsene telefonieren nur freihändig (<span lang="en">hands-free</span>) und nur, wenn es nötig ist. Das Handy sitzt in einer Halterung an Scheibe, Armaturenbrett oder Mittelkonsole und wird nur mit einem Wisch oder Tipp bedient. Minderjährige telefonieren gar nicht, außer im Notfall.',
      refs: [hb(S8, 'Cell Phones and Texting', 'safe-driving-cont2'), hb(S8, 'Minors And Cell Phones', 'safe-driving-cont2')],
    },
    tip: 'Navi-App? Nur in der Halterung und mit einem einzigen Tipp oder Wisch.',
    questions: ['dis-01', 'dis-03', 'dis-04'],
  },
  {
    id: 'kindersitz',
    group: 'regeln',
    title: 'Kindersitze',
    en: 'Child passenger restraint systems',
    kind: 'anders',
    de: {
      short: 'Unter 12 Jahren und 150 cm',
      text: 'Kinder unter 12 Jahren, die kleiner als 150 cm sind, fahren auf Sitzen mit Gurtpflicht nur in einem geeigneten Kindersitz mit.',
      refs: [stvo('§ 21 Abs. 1a StVO', '__21')],
    },
    ca: {
      short: 'Unter 8 Jahren: Kindersitz hinten',
      text: 'Kinder unter 8 Jahren oder kleiner als 4 Fuß 9 Zoll (ca. 1,45 m) fahren im Kindersitz auf der Rückbank, nur mit wenigen Ausnahmen vorne. Unter 2 Jahren (und unter 40 US-Pfund, ca. 18 kg, und kleiner als 3 Fuß 4 Zoll, ca. 1 m) rückwärts gerichtet. Ein Kind im rückwärts gerichteten Sitz fährt nie auf dem Vordersitz eines Autos mit Airbag.',
      refs: [hb(S8, 'Child Restraint System and Safety Seats', 'safe-driving-cont1')],
    },
    tip: 'Die Zahlen im Test: 8 Jahre oder 4 Fuß 9 Zoll, und unter 2 Jahren rückwärts gerichtet.',
    questions: ['occ-03'],
  },
];

export const DE_CA_SOURCES: readonly StatuteRef[] = [
  { label: 'Straßenverkehrs-Ordnung (StVO)', url: 'https://www.gesetze-im-internet.de/stvo_2013/' },
  { label: 'Straßenverkehrsgesetz (StVG), §§ 24a und 24c', url: 'https://www.gesetze-im-internet.de/stvg/' },
];
