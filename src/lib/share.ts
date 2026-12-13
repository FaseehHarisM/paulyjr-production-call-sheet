import type { CallSheet } from '../types';
import { isValidCallSheet } from './validation';

export const SHARE_HASH_PARAM = 'sheet';
export const MAX_SHARE_URL_LENGTH = 16000;

function bytesToBase64Url(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function base64UrlToBytes(encoded: string): Uint8Array {
  if (!/^[A-Za-z0-9\-_]+$/.test(encoded)) {
    throw new Error('Invalid base64url characters');
  }

  const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const padLength = (4 - (base64.length % 4)) % 4;
  const padded = base64 + '='.repeat(padLength);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);

  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }

  return bytes;
}

/**
 * Encodes a CallSheet as UTF-8 JSON wrapped in URL-safe Base64.
 */
export function encodeCallSheet(callSheet: CallSheet): string {
  const json = JSON.stringify(callSheet);
  const utf8Bytes = new TextEncoder().encode(json);
  return bytesToBase64Url(utf8Bytes);
}

/**
 * Decodes and validates a URL-safe Base64 encoded CallSheet payload.
 * Returns null if decoding, UTF-8 parsing, JSON parsing, or schema validation fails.
 */
export function decodeCallSheet(encoded: string): CallSheet | null {
  try {
    if (!encoded || encoded.trim().length === 0) {
      return null;
    }

    const bytes = base64UrlToBytes(encoded.trim());
    const json = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    const parsed: unknown = JSON.parse(json);

    if (!isValidCallSheet(parsed)) {
      return null;
    }

    return {
      schemaVersion: 1,
      shootDate: parsed.shootDate.trim(),
      location: parsed.location.trim(),
      generalCallTime: parsed.generalCallTime.trim(),
      scenes: parsed.scenes.map((scene) => ({
        id: scene.id,
        sceneNumber: scene.sceneNumber.trim(),
        description: scene.description.trim(),
        time: scene.time.trim(),
      })),
      cast: parsed.cast.map((member) => ({
        id: member.id,
        name: member.name.trim(),
        character: member.character.trim(),
        callTime: member.callTime.trim(),
      })),
    };
  } catch {
    return null;
  }
}

export type BuildShareUrlResult =
  | {
      ok: true;
      url: string;
      length: number;
    }
  | {
      ok: false;
      reason: 'too_large' | 'encode_failed';
      message: string;
    };

/**
 * Builds a shareable URL containing the encoded call sheet in the hash fragment.
 */
export function buildShareUrl(
  callSheet: CallSheet,
  baseUrl?: string,
): BuildShareUrlResult {
  try {
    const encoded = encodeCallSheet(callSheet);
    const fallbackBase =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}`
        : 'https://example.com/';
    const cleanBase = (baseUrl ?? fallbackBase).split('#')[0];
    const params = new URLSearchParams();
    params.set(SHARE_HASH_PARAM, encoded);
    const url = `${cleanBase}#${params.toString()}`;

    if (url.length > MAX_SHARE_URL_LENGTH) {
      return {
        ok: false,
        reason: 'too_large',
        message:
          'This call sheet has too many entries to share inside a single link. Remove a few items or print/save it as a PDF instead.',
      };
    }

    return {
      ok: true,
      url,
      length: url.length,
    };
  } catch {
    return {
      ok: false,
      reason: 'encode_failed',
      message: 'Unable to encode this call sheet into a shareable link.',
    };
  }
}

export type ParsedShareHash =
  | { status: 'none' }
  | { status: 'valid'; callSheet: CallSheet }
  | { status: 'invalid' };

/**
 * Parses window.location.hash to detect and decode a shared call sheet.
 */
export function parseShareHash(hash: string): ParsedShareHash {
  if (!hash || hash === '#') {
    return { status: 'none' };
  }

  const rawQuery = hash.startsWith('#') ? hash.slice(1) : hash;
  const params = new URLSearchParams(rawQuery);

  if (!params.has(SHARE_HASH_PARAM)) {
    return { status: 'none' };
  }

  const encoded = params.get(SHARE_HASH_PARAM) ?? '';
  const decoded = decodeCallSheet(encoded);

  if (!decoded) {
    return { status: 'invalid' };
  }

  return { status: 'valid', callSheet: decoded };
}
