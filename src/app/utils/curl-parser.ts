import { ApiRequestDraft, HeaderEntry, HttpMethod } from '../models/api.models';
import { createDefaultRequest } from './request-utils';

const DATA_FLAGS = new Set(['-d', '--data', '--data-raw', '--data-binary', '--data-ascii']);

export function parseCurlCommand(command: string): ApiRequestDraft {
  const tokens = tokenize(command);
  const request = createDefaultRequest();
  const headers: HeaderEntry[] = [];
  let url = '';
  let method: HttpMethod = 'GET';
  let body = request.body;

  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];

    if (index === 0 && token === 'curl') {
      continue;
    }

    if (token === '-X' || token === '--request') {
      method = normalizeMethod(tokens[index + 1]);
      index += 1;
      continue;
    }

    if (token === '--url') {
      url = tokens[index + 1] ?? '';
      index += 1;
      continue;
    }

    if (token === '-H' || token === '--header') {
      const headerToken = tokens[index + 1] ?? '';
      const separatorIndex = headerToken.indexOf(':');

      if (separatorIndex > -1) {
        headers.push({
          key: headerToken.slice(0, separatorIndex).trim(),
          value: headerToken.slice(separatorIndex + 1).trim(),
          enabled: true
        });
      }

      index += 1;
      continue;
    }

    if (DATA_FLAGS.has(token)) {
      body = tokens[index + 1] ?? '';

      if (method === 'GET') {
        method = 'POST';
      }

      index += 1;
      continue;
    }

    if (!token.startsWith('-') && !url) {
      url = token;
    }
  }

  if (!url) {
    throw new Error('Could not find a URL in that cURL command.');
  }

  return {
    ...request,
    method,
    url,
    headers: headers.length ? headers : request.headers,
    body
  };
}

function normalizeMethod(rawMethod?: string): HttpMethod {
  const upperMethod = rawMethod?.toUpperCase() ?? 'GET';

  if (upperMethod === 'POST' || upperMethod === 'PUT' || upperMethod === 'DELETE') {
    return upperMethod;
  }

  return 'GET';
}

function tokenize(input: string): string[] {
  const tokens: string[] = [];
  let current = '';
  let quote: '"' | "'" | null = null;
  let escaping = false;

  for (const character of input.trim()) {
    if (escaping) {
      current += character;
      escaping = false;
      continue;
    }

    if (character === '\\') {
      escaping = true;
      continue;
    }

    if (quote) {
      if (character === quote) {
        quote = null;
      } else {
        current += character;
      }
      continue;
    }

    if (character === '"' || character === "'") {
      quote = character;
      continue;
    }

    if (/\s/.test(character)) {
      if (current) {
        tokens.push(current);
        current = '';
      }
      continue;
    }

    current += character;
  }

  if (current) {
    tokens.push(current);
  }

  return tokens;
}
