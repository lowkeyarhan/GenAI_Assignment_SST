import { Router } from 'express';
import { asyncRoute } from './errorHandler.js';

export function createRoutes({ controller, path }) {
  const router = Router();

  router.get('/health', (_request, response) => {
    return response.status(200).json({ status: 'ok' });
  });

  router.post(path, asyncRoute(controller.handle));

  return router;
}
