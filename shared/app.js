import express from 'express';
import { errorHandler } from './errorHandler.js';

export function createApp({ routes }) {
  if (!routes || typeof routes !== 'function') {
    throw new TypeError('createApp requires routes created by createRoutes().');
  }

  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));
  app.use(routes);
  app.use(errorHandler);

  return app;
}
