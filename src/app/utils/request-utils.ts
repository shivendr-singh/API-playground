import {
  ApiRequestDraft,
  EnvironmentPreset,
  HeaderEntry,
  VariableEntry
} from '../models/api.models';

export function createEmptyHeader(): HeaderEntry {
  return { key: '', value: '', enabled: true };
}

export function createDefaultRequest(): ApiRequestDraft {
  return {
    method: 'GET',
    url: '{{baseUrl}}/posts/1',
    headers: [createEmptyHeader()],
    body: '{\n  "title": "Ship a fast API client"\n}'
  };
}

export function createDefaultEnvironments(): EnvironmentPreset[] {
  return [
    {
      id: 'dev',
      label: 'dev',
      variables: [
        { key: 'baseUrl', value: 'https://jsonplaceholder.typicode.com' }
      ]
    },
    {
      id: 'prod',
      label: 'prod',
      variables: [
        { key: 'baseUrl', value: 'https://dummyjson.com' }
      ]
    }
  ];
}

export function validateJsonBody(body: string): string | null {
  const trimmed = body.trim();

  if (!trimmed) {
    return null;
  }

  try {
    JSON.parse(trimmed);
    return null;
  } catch {
    return 'Body must be valid JSON before sending.';
  }
}

export function buildVariableMap(environment: EnvironmentPreset): Record<string, string> {
  return environment.variables.reduce<Record<string, string>>((accumulator, entry) => {
    if (entry.key.trim()) {
      accumulator[entry.key.trim()] = entry.value;
    }

    return accumulator;
  }, {});
}

export function interpolateValue(value: string, variables: VariableEntry[]): string {
  return variables.reduce((result, entry) => {
    if (!entry.key.trim()) {
      return result;
    }

    return result.replaceAll(`{{${entry.key.trim()}}}`, entry.value);
  }, value);
}

export function sanitizeHeaders(headers: HeaderEntry[], variables: VariableEntry[]): HeaderEntry[] {
  return headers
    .filter((header) => header.enabled && header.key.trim())
    .map((header) => ({
      ...header,
      key: interpolateValue(header.key, variables).trim(),
      value: interpolateValue(header.value, variables)
    }));
}
