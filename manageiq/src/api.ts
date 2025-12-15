import { createApiRef, DiscoveryApi, FetchApi, IdentityApi } from '@backstage/core-plugin-api';

export interface ServiceTemplate { id: number; name: string; description?: string; service_type?: string; prov_type?: string; display?: boolean }

export interface ManageIqApi {
  listServiceTemplates(): Promise<ServiceTemplate[]>;
  order(templateId: number, dialogInputs?: Record<string, any>): Promise<any>;
  listRequests(requester?: string): Promise<any[]>;
}

export const manageIqApiRef = createApiRef<ManageIqApi>({ id: 'plugin.manageiq.api' });

export class ManageIqClient implements ManageIqApi {
  constructor(private readonly opts: { discoveryApi: DiscoveryApi; fetchApi: FetchApi; identityApi?: IdentityApi }) {}

  private async baseUrl() {
    return await this.opts.discoveryApi.getBaseUrl('manageiq'); // -> /api/manageiq
  }

  private async authedInit(init?: RequestInit) {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (this.opts.identityApi) {
      const { token } = await this.opts.identityApi.getCredentials();
      if (token) headers['Authorization'] = `Bearer ${token}`; // Necesiario si el backend valida authz
    }
    return { ...init, headers };
  }

  async listServiceTemplates() {
    const res = await fetch(`${await this.baseUrl()}/service-templates`, await this.authedInit());
    const json = await res.json();
    return json?.resources ?? json?.data ?? [];
  }

  async order(templateId: number, dialogInputs?: Record<string, any>) {
    const res = await fetch(`${await this.baseUrl()}/requests/order`, await this.authedInit({
      method: 'POST',
      body: JSON.stringify({ templateId, dialogInputs }),
    }));
    return res.json();
  }

  async listRequests(requester?: string) {
    const url = new URL(`${await this.baseUrl()}/requests`, window.location.origin);
    if (requester) url.searchParams.set('requester', requester);
    const res = await fetch(url.toString(), await this.authedInit());
    const json = await res.json();
    return json?.resources ?? json?.data ?? [];
  }
}
