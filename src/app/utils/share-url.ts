import { SharePayload } from '../models/api.models';

const SHARE_PARAM = 'share';

export function buildShareUrl(payload: SharePayload): string {
  const encodedPayload = encodePayload(payload);
  const url = new URL(window.location.href);

  url.searchParams.set(SHARE_PARAM, encodedPayload);

  return url.toString();
}

export function readSharePayload(): SharePayload | null {
  const url = new URL(window.location.href);
  const encodedPayload = url.searchParams.get(SHARE_PARAM);

  if (!encodedPayload) {
    return null;
  }

  try {
    const decodedJson = decodePayload(encodedPayload);
    const payload = JSON.parse(decodedJson) as SharePayload;

    if (!payload.request || !payload.environment) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

function encodePayload(payload: SharePayload): string {
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = '';

  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });

  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function decodePayload(value: string): string {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));

  return new TextDecoder().decode(bytes);
}
