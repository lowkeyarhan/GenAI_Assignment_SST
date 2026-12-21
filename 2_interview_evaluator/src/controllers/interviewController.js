import { successResponse, validationError } from '../views/responses.js';
import { createUpstreamError } from '../services/aiText.js';

export function createInterviewController({ service }) {
  if (!service || typeof service.execute !== 'function' || typeof service.validate !== 'function') {
    throw new TypeError(
      'createInterviewController requires a service with validate() and execute() methods.'
    );
  }

  async function handle(request, response) {
    const validation = service.validate(request.body);
    if (validation) {
      return response.status(400).json(validationError(validation));
    }

    const answer = await service.execute(request.body);
    if (typeof answer !== 'string' || !answer.trim()) {
      throw createUpstreamError();
    }
    return response.status(200).json(successResponse(answer.trim()));
  }

  return { handle };
}
