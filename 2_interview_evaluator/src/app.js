import express from 'express';
import {
  internalErrorResponse,
  payloadTooLargeResponse,
  validationError
} from './views/responses.js';

// Builds the Express app. Does not call listen() — see server.js for that.
export function createApp({ routes }) {
  if (!routes || typeof routes !== 'function') {
    throw new TypeError('createApp requires routes created by createInterviewRoutes().');
  }

  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));
  app.use(routes);

  // Convert malformed JSON and unexpected errors into safe API responses.
  app.use((error, _request, response, _next) => {
    if (error instanceof SyntaxError && 'body' in error) {
      return response.status(400).json(validationError('Request body must contain valid JSON.'));
    }

    if (error?.type === 'entity.too.large') {
      return response.status(413).json(payloadTooLargeResponse());
    }

    console.error('[request] Unexpected application error:', error?.message || 'Unknown error');
    return response.status(500).json(internalErrorResponse());
  });

  return app;
}
