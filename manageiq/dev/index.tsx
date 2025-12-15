import { createDevApp } from '@backstage/dev-utils';
import { manageiqPlugin, ManageiqPage } from '../src/plugin';

createDevApp()
  .registerPlugin(manageiqPlugin)
  .addPage({
    element: <ManageiqPage />,
    title: 'Root Page',
    path: '/manageiq',
  })
  .render();
