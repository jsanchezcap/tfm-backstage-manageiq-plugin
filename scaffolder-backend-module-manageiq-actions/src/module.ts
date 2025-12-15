import { createBackendModule, coreServices } from '@backstage/backend-plugin-api';
import { scaffolderActionsExtensionPoint } from '@backstage/plugin-scaffolder-node';
import { createOrderServiceAction } from '@internal/plugin-manageiq-backend';

export default createBackendModule({
  pluginId: 'scaffolder',
  moduleId: 'manageiq-actions',
  register(env) {
    env.registerInit({
      deps: { logger: coreServices.logger, config: coreServices.rootConfig, actions: scaffolderActionsExtensionPoint },
      async init({ logger, config, actions }) {
        actions.addActions(createOrderServiceAction(config));
        logger.info('ManageIQ scaffolder action registered');
      },
    });
  },
});

