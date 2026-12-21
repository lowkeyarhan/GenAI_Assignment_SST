import { createApp } from '../../shared/app.js';
import { createController } from '../../shared/controller.js';
import { createRoutes } from '../../shared/routes.js';
import { resolvePort, startServer } from '../../shared/httpServer.js';
import { createLLM, loadLLMConfig, loadRootEnv } from '../../shared/llm.js';
import { createHelpdeskService } from './services/helpdeskService.js';

loadRootEnv();

const model = createLLM(loadLLMConfig());
const service = createHelpdeskService({ model });
const controller = createController({ service });
const routes = createRoutes({ controller, path: '/helpdesk/chat' });
const app = createApp({ routes });

startServer(app, resolvePort(3004));
