import { Router } from 'express';
import { asyncRoute } from '../views/responses.js';

export function createInterviewRoutes({ controller }) {
  const router = Router();

  router.get('/health', (_request, response) => {
    return response.status(200).json({ status: 'ok' });
  });

  router.post('/interview/evaluate', asyncRoute(controller.handle));

  return router;
}
