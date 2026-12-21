import { Router } from 'express';
import { asyncRoute } from '../../../shared/errorHandler.js';

export function createHelpdeskRoutes({ controller }) {
  const router = Router();

  router.get('/health', (_request, response) => {
    return response.status(200).json({ status: 'ok' });
  });

  router.post('/helpdesk/chat', asyncRoute(controller.handle));

  return router;
}
