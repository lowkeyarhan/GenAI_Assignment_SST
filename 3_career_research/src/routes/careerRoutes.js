import { Router } from 'express';
import { asyncRoute } from '../views/responses.js';

// Routes: which URL goes to which controller. Nothing else happens here.
export function createCareerRoutes({ controller }) {
  const router = Router();

  router.get('/health', (_request, response) => {
    return response.status(200).json({ status: 'ok' });
  });

  router.post('/career/analyze', asyncRoute(controller.handle));

  return router;
}
