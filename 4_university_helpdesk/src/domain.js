import { universityInformation } from './data.js';

export function normalizeTopic(topic) {
  return typeof topic === 'string' ? topic.trim().toLowerCase().replace(/\s+/g, ' ') : '';
}

export function getUniversityInformation(topic, records = universityInformation) {
  const normalized = normalizeTopic(topic);
  if (!normalized) return { found: false, topic: normalized, information: null };
  const match = records.find((item) => normalizeTopic(item.topic) === normalized);
  return match
    ? { found: true, topic: match.topic, information: match.information }
    : { found: false, topic: normalized, information: null };
}
