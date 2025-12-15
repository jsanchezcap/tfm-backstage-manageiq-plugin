export interface ManageIqConfig {
  baseUrl: string;
  verifySsl: boolean;
  auth: { type: 'token' | 'basic'; token?: string; username?: string; password?: string };
}


export interface OrderRequestBody {
  templateId: number; // ID de la Service Template en MIQ
  dialogInputs?: Record<string, any>; // Campos del diálogo (clave/valor)
}
