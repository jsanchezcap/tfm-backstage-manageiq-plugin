import { createTemplateAction } from '@backstage/plugin-scaffolder-node';
import { ManageIqClient } from '../client';
import { Config } from '@backstage/backend-plugin-api';

export const createOrderServiceAction = (cfg: Config) =>
  createTemplateAction<{ templateId: number; dialogInputs?: Record<string, any> }>({
    id: 'manageiq:order',
    description: 'Ordena un servicio en ManageIQ',
    schema: {
      input: {
        required: ['templateId'],
        type: 'object',
        properties: {
          templateId: { type: 'number' },
          dialogInputs: { type: 'object', additionalProperties: true },
        },
      },
    },
    async handler(ctx) {
      const miq = new ManageIqClient({
        baseUrl: cfg.getString('manageiq.baseUrl'),
        verifySsl: cfg.getOptionalBoolean('manageiq.verifySsl') ?? true,
        auth: {
          type: cfg.getString('manageiq.auth.type') as any,
            token: cfg.getOptionalString('manageiq.auth.token'),
            username: cfg.getOptionalString('manageiq.auth.username'),
            password: cfg.getOptionalString('manageiq.auth.password'),
        },
      } as any);
      const res = await miq.post(`/service_templates/${ctx.input.templateId}`, {
        action: 'order',
        resource: { dialog_inputs: ctx.input.dialogInputs ?? {} },
      });
      ctx.output('result', res);
    },
});
