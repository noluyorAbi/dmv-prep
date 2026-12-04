import type { TopicId } from '../data/topics';
import type { SignId } from '../data/signs';

export interface Bilingual {
  en: string;
  de: string;
}

/** Cross-topic question tags. 'de-vs-ca': the question belongs to a card on the Germany vs. California page. */
export type QuestionTag = 'de-vs-ca';

export interface Question {
  id: string;
  topic: TopicId;
  q: Bilingual;
  options: [Bilingual, Bilingual, Bilingual];
  /** Index of the correct option as authored (options are shuffled at render time). */
  answer: 0 | 1 | 2;
  /** German explanation. */
  explain: string;
  ref: { section: string; heading: string };
  sign?: SignId;
  tags?: QuestionTag[];
}
