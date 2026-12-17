export interface Env {
  DB: D1Database;
  ASSETS?: Fetcher;
  DEMO_MODE: string;
  ENVIRONMENT: string;
  APP_NAME: string;
  SESSION_PEPPER?: string;
}

export interface AppEnv {
  Bindings: Env;
}

export interface HealthSnapshot {
  ok: boolean;
  dbConnected: boolean;
  tablesCount: number;
  counts: {
    specializations: number;
    doctors: number;
    services: number;
    appointments: number;
  } | null;
}
