import { createApp } from '../../shared/app.js';
import { createController } from '../../shared/controller.js';
import { createRoutes } from '../../shared/routes.js';
import { resolvePort, startServer } from '../../shared/httpServer.js';
import { createLLM, loadLLMConfig, loadRootEnv } from '../../shared/llm.js';
import { createSupportService } from './services/supportService.js';

loadRootEnv();

const model = createLLM(loadLLMConfig());
const service = createSupportService({ model });
const controller = createController({ service });
const routes = createRoutes({ controller, path: '/support/reply' });
const app = createApp({ routes });

startServer(app, resolvePort(3001));
