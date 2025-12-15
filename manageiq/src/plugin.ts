import { createPlugin, createRoutableExtension } from '@backstage/core-plugin-api';
import { rootRouteRef } from './routes';

export const manageiqPlugin = createPlugin({
  id: 'manageiq',
  routes: { root: rootRouteRef },
});

export const ManageIqPage = manageiqPlugin.provide(
  createRoutableExtension({
    name: 'ManageIqPage',
    component: () => import('./components/ServiceCatalogPage').then(m => m.ServiceCatalogPage),
    mountPoint: rootRouteRef,
  }),
);
