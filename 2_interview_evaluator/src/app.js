import express from 'express';
import { asyncRoute, validationError } from './http.js';

export function createApp({ service }) {
  if (!service || typeof service.execute !== 'function' || typeof service.validate !== 'function') {
    throw new TypeError('createApp requires a service with validate() and execute() methods.');
  }

  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  app.get('/health', (_request, response) => {
    return response.status(200).json({ status: 'ok' });
  });

  app.post(
    '/interview/evaluate',
    asyncRoute(async (request, response) => {
      const validation = service.validate(request.body);
      if (validation) {
        return response.status(400).json(validationError(validation));
      }

      try {
        const answer = await service.execute(request.body);
        if (typeof answer !== 'string' || !answer.trim()) {
          throw new Error('The AI service returned an empty response.');
        }
        return response.status(200).json({ response: answer.trim() });
      } catch (error) {
        console.error('[request] Upstream operation failed:', error?.message || 'Unknown error');
        return response.status(502).json({
          error: {
            code: 'UPSTREAM_AI_ERROR',
            message: 'The AI service could not complete the request. Please try again.'
          }
        });
      }
    })
  );

  // Convert malformed JSON and unexpected errors into safe API responses.
  app.use((error, _request, response, _next) => {
    if (error instanceof SyntaxError && 'body' in error) {
      return response.status(400).json(validationError('Request body must contain valid JSON.'));
    }

    if (error?.type === 'entity.too.large') {
      return response.status(413).json({
        error: {
          code: 'PAYLOAD_TOO_LARGE',
          message: 'Request body exceeds 100kb.'
        }
      });
    }

    console.error('[request] Unexpected application error:', error?.message || 'Unknown error');
    return response.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'An unexpected server error occurred.'
      }
    });
  });

  return app;
}
