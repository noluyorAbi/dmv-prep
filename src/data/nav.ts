export interface NavItem {
  href: string;
  label: string;
  /** short label for the mobile tab bar */
  short?: string;
  icon: 'home' | 'learn' | 'exam' | 'repeat' | 'cards' | 'chart' | 'car' | 'id' | 'calendar' | 'help' | 'source' | 'flag';
  hint?: string;
}

/** Mobile tab bar (plus a "Mehr" button) and the main desktop links. */
export const PRIMARY: NavItem[] = [
  { href: '/', label: 'Start', icon: 'home' },
  { href: '/lernen/', label: 'Lernen', icon: 'learn' },
  { href: '/pruefung/', label: 'Prüfung', icon: 'exam' },
  { href: '/wiederholen/', label: 'Wiederholen', short: 'Fehler', icon: 'repeat' },
];

export const PRACTICE: NavItem[] = [
  { href: '/karteikarten/', label: 'Karteikarten', icon: 'cards', hint: 'Schilder und Zahlen' },
  { href: '/fortschritt/', label: 'Fortschritt', icon: 'chart', hint: 'Statistik und Einstellungen' },
];

export const GUIDES: NavItem[] = [
  { href: '/deutschland-kalifornien/', label: 'Deutschland vs. Kalifornien', short: 'DE vs. CA', icon: 'flag', hint: 'Was in Kalifornien anders ist' },
  { href: '/fahrpruefung/', label: 'Fahrprüfung', icon: 'car', hint: 'Behind-the-Wheel Test' },
  { href: '/real-id/', label: 'REAL ID mit J-1', icon: 'id', hint: 'Dokumente und Checkliste' },
  { href: '/termin/', label: 'Ablauf und Termin', icon: 'calendar', hint: 'Schritt für Schritt' },
  { href: '/faq/', label: 'FAQ', icon: 'help', hint: 'Häufige Fragen' },
  { href: '/quellen/', label: 'Quellen', icon: 'source', hint: 'Offizielle DMV-Seiten' },
];
