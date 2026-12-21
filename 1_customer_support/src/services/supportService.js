import { buildSupportMessages } from './prompt.js';
import { isNonEmptyString, getTextContent, createUpstreamError } from '../../../shared/aiText.js';

const ALLOWED_TONES = new Set(['professional', 'friendly', 'apologetic']);

export function validateSupportRequest(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return 'Request body must be a JSON object.';
  }

  if (!isNonEmptyString(body.customerName)) {
    return 'customerName is required and must be a non-empty string.';
  }

  if (!isNonEmptyString(body.complaint)) {
    return 'complaint is required and must be a non-empty string.';
  }

  if (!ALLOWED_TONES.has(body.tone)) {
    return 'tone must be professional, friendly, or apologetic.';
  }

  return null;
}

export function createSupportService({ model }) {
  if (!model || typeof model.invoke !== 'function') {
    throw new TypeError('A model with invoke() is required.');
  }

  return {
    validate: validateSupportRequest,

    async execute(payload) {
      try {
        const messages = buildSupportMessages({
          customerName: payload.customerName.trim(),
          complaint: payload.complaint.trim(),
          tone: payload.tone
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
