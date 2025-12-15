import fetch, { Headers } from 'node-fetch';
import https from 'https';
import { ManageIqConfig } from './types';


export class ManageIqClient {
  private readonly baseUrl: string;
  private readonly headers: Headers;
  private readonly agent: https.Agent | undefined;


  constructor(cfg: ManageIqConfig) {
    this.baseUrl = cfg.baseUrl.replace(/\/$/, '');
    this.headers = new Headers({ 'Accept': 'application/json', 'Content-Type': 'application/json' });


    if (cfg.auth?.type === 'token' && cfg.auth.token) {
      this.headers.set('X-Auth-Token', cfg.auth.token);
    } else if (cfg.auth?.type === 'basic' && cfg.auth.username && cfg.auth.password) {
      const basic = Buffer.from(`${cfg.auth.username}:${cfg.auth.password}`).toString('base64');
      this.headers.set('Authorization', `Basic ${basic}`);
    }


    this.agent = new https.Agent({ rejectUnauthorized: cfg.verifySsl !== false });
  }


  private url(path: string) {
    return `${this.baseUrl}${path}`;
  }


  async get(path: string) {
    const res = await fetch(this.url(path), { method: 'GET', headers: this.headers, agent: this.agent });
    if (!res.ok) throw new Error(`GET ${path} -> ${res.status} ${await res.text()}`);
    return res.json();
  }


  async post(path: string, body: unknown) {
    const res = await fetch(this.url(path), { method: 'POST', headers: this.headers, agent: this.agent, body: JSON.stringify(body) });
    if (!res.ok) throw new Error(`POST ${path} -> ${res.status} ${await res.text()}`);
    return res.json();
  }
}
