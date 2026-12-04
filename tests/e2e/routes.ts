export const TOPIC_IDS = [
  'right-of-way', 'signals', 'signs', 'markings', 'turns', 'speed', 'parking', 'freeway', 'sharing', 'school',
  'railroad', 'alcohol', 'distraction', 'occupants', 'emergency', 'collisions', 'license', 'lights', 'conditions',
  'safe-driving',
];

export const ROUTES = [
  '/',
  '/lernen/',
  '/lernen/mix/',
  ...TOPIC_IDS.map((t) => `/lernen/${t}/`),
  '/pruefung/',
  '/wiederholen/',
  '/karteikarten/',
  '/fortschritt/',
  '/deutschland-kalifornien/',
  '/lernen/deutschland-kalifornien/',
  '/fahrpruefung/',
  '/real-id/',
  '/termin/',
  '/faq/',
  '/quellen/',
];
