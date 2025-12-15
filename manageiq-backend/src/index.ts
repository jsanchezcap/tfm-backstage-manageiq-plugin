import { coreServices, createBackendPlugin } from '@backstage/backend-plugin-api';
import { createRouter } from './router';
import { createOrderServiceAction } from './actions/orderServiceAction';
import { scaffolderActionsExtensionPoint } from '@backstage/plugin-scaffolder-node/alpha';

export { createOrderServiceAction } from './actions/orderServiceAction';
export { default } from './plugin';

export default createBackendPlugin({
  pluginId: 'manageiq',
  register(env) {
    env.registerInit({
      deps: {
        logger: coreServices.logger,
        config: coreServices.rootConfig,
        httpRouter: coreServices.httpRouter,
        scaffolderActions: scaffolderActionsExtensionPoint,
      },
      async init({ logger, config, httpRouter, scaffolderActions }) {
        const router = await createRouter({ logger, config });
        httpRouter.use(router);

        // registra la acción del Scaffolder
        scaffolderActions.addActions(createOrderServiceAction(config));
      },
    });
  },
});
