import { successResponse, upstreamErrorResponse, validationError } from '../views/responses.js';

// Controller: reads the HTTP request, asks the service, sends the view response.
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

    try {
      const answer = await service.execute(request.body);
      if (typeof answer !== 'string' || !answer.trim()) {
        throw new Error('The AI service returned an empty response.');
      }
      return response.status(200).json(successResponse(answer.trim()));
    } catch (error) {
      console.error('[request] Upstream operation failed:', error?.message || 'Unknown error');
      return response.status(502).json(upstreamErrorResponse());
    }
  }

  return { handle };
}
