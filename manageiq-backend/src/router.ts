import express from 'express';
import { LoggerService, Config } from '@backstage/backend-plugin-api';
import { ManageIqClient } from './client';
import { ManageIqConfig, OrderRequestBody } from './types';


export interface RouterOptions {
  logger: LoggerService;
  config: Config;
}

export async function createRouter({ logger, config }: RouterOptions): Promise<express.Router> {
  const router = express.Router();
  router.use(express.json());


  const cfg: ManageIqConfig = {
    baseUrl: config.getString('manageiq.baseUrl'),
    verifySsl: config.getOptionalBoolean('manageiq.verifySsl') ?? true,
    auth: {
      type: config.getString('manageiq.auth.type') as 'token' | 'basic',
      token: config.getOptionalString('manageiq.auth.token'),
      username: config.getOptionalString('manageiq.auth.username'),
      password: config.getOptionalString('manageiq.auth.password'),
    },
  };

  const miq = new ManageIqClient(cfg);

  // Listado de catálogos
  router.get('/service-catalogs', async (_req, res) => {
    try {
      const data = await miq.get('/service_catalogs?expand=resources&attributes=id,name,description');
      res.json(data);
    } catch (e: any) {
      logger.error(e?.message);
      res.status(500).json({ error: e?.message });
    }
  });

  // Listado de Plantillas (Service Templates)
  router.get('/service-templates', async (_req, res) => {
    try {
      const data = await miq.get('/service_templates?expand=resources&attributes=id,name,service_type,display,prov_type,description');
      res.json(data);
    } catch (e: any) {
      logger.error(e?.message);
      res.status(500).json({ error: e?.message });
    }
  });

  // Detalle de una plantilla + campos de diálogo (si aplica)
  router.get('/service-templates/:id', async (req, res) => {
    const { id } = req.params;
    try {
      const tmpl = await miq.get(`/service_templates/${id}?attributes=id,name,description,service_type,prov_type,display,service_dialogs`);
      res.json(tmpl);
    } catch (e: any) {
      logger.error(e?.message);
      res.status(500).json({ error: e?.message });
    }
  });

  // Ordenar un servicio (action: order)
  router.post('/requests/order', async (req, res) => {
    const body = req.body as OrderRequestBody;
    if (!body?.templateId) return res.status(400).json({ error: 'templateId es obligatorio' });

    try {
      // Payload típico de MIQ para order sobre Service Template
      const payload = {
        action: 'order',
        resource: {
          // MIQ permite enviar dialog_fields/dialog_inputs dependiendo del diálogo
          // Aquí usamos dialog_inputs genéricos (ajusta a tu diálogo real)
          dialog_inputs: body.dialogInputs ?? {},
        },
      };
      const result = await miq.post(`/service_templates/${body.templateId}`, payload);
      res.json(result);
    } catch (e: any) {
      logger.error(e?.message);
      res.status(500).json({ error: e?.message });
    }
  });

  // Listar Requests (opcionalmente filtrar por requester)
  router.get('/requests', async (req, res) => {
    try {
      const requester = req.query.requester as string | undefined; // p.ej. email del identity
      const filter = requester ? `&filter[]=requester_name=${encodeURIComponent(requester)}` : '';
      const data = await miq.get(`/requests?expand=resources&attributes=id,request_type,request_state,message,created_on,updated_on${filter}`);
      res.json(data);
    } catch (e: any) {
      logger.error(e?.message);
      res.status(500).json({ error: e?.message });
    }
  });

  return router;
}
