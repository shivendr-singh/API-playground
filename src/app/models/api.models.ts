export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

export interface HeaderEntry {
  key: string;
  value: string;
  enabled: boolean;
}

export interface VariableEntry {
  key: string;
  value: string;
}

export interface EnvironmentPreset {
  id: string;
  label: string;
  variables: VariableEntry[];
}

export interface ApiRequestDraft {
  method: HttpMethod;
  url: string;
  headers: HeaderEntry[];
  body: string;
}

export interface ApiResponseState {
  status: number | null;
  statusText: string;
  time: number;
  isJson: boolean;
  rawBody: string;
  prettyBody: string;
  headers: HeaderEntry[];
  resolvedUrl: string;
  error?: string;
}

export interface HistoryItem {
  id: string;
  timestamp: string;
  environmentId: string;
  resolvedUrl: string;
  request: ApiRequestDraft;
}

export interface PersistedState {
  request: ApiRequestDraft;
  response: ApiResponseState | null;
  history: HistoryItem[];
  environments: EnvironmentPreset[];
  activeEnvironmentId: string;
}

export interface SharePayload {
  request: ApiRequestDraft;
  environment: EnvironmentPreset;
}
