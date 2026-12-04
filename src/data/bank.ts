// The question bank: every JSON file in ./questions, merged and sorted by topic order.
import type { Question } from '../lib/types';
import { TOPIC_IDS, type TopicId } from './topics';

const modules = import.meta.glob<{ default: Question[] }>('./questions/*.json', { eager: true });

const order = new Map(TOPIC_IDS.map((id, i) => [id, i]));

export const BANK: readonly Question[] = Object.values(modules)
  .flatMap((m) => m.default)
  .sort((a, b) => (order.get(a.topic)! - order.get(b.topic)!) || a.id.localeCompare(b.id, 'en', { numeric: true }));

export const BY_ID: ReadonlyMap<string, Question> = new Map(BANK.map((q) => [q.id, q]));

export function questionsFor(topic: TopicId): Question[] {
  return BANK.filter((q) => q.topic === topic);
}

export function countsByTopic(): Record<TopicId, number> {
  const counts = Object.fromEntries(TOPIC_IDS.map((t) => [t, 0])) as Record<TopicId, number>;
  for (const q of BANK) counts[q.topic] += 1;
  return counts;
}
