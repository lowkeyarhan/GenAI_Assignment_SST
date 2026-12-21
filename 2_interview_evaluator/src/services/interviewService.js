import { buildInterviewMessages } from './prompt.js';
import { isNonEmptyString, getTextContent, createUpstreamError } from '../../../shared/aiText.js';

const REQUIRED_FIELDS = ['topic', 'difficulty', 'question', 'candidateAnswer'];

export function validateInterviewRequest(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return 'Request body must be a JSON object.';
  }

  for (const field of REQUIRED_FIELDS) {
    if (!isNonEmptyString(body[field])) {
      return `${field} is required and must be a non-empty string.`;
    }
  }

  if (body.referenceAnswer !== undefined && !isNonEmptyString(body.referenceAnswer)) {
    return 'referenceAnswer must be a non-empty string when provided.';
  }

  return null;
}

export function createInterviewService({ model }) {
  if (!model || typeof model.invoke !== 'function') {
    throw new TypeError('A model with invoke() is required.');
  }

  return {
    validate: validateInterviewRequest,

    async execute(payload) {
      try {
        const messages = buildInterviewMessages({
          topic: payload.topic.trim(),
          difficulty: payload.difficulty.trim(),
          question: payload.question.trim(),
          candidateAnswer: payload.candidateAnswer.trim(),
          referenceAnswer: payload.referenceAnswer?.trim()
        });

        const result = await model.invoke(messages);
        const answer = getTextContent(result?.content);

        if (!answer) {
          throw new Error('Empty model response.');
        }

        return answer;
      } catch {
        throw createUpstreamError();
      }
    }
  };
}
