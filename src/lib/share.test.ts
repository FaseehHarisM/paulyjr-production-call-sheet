import { describe, expect, it } from 'vitest';
import {
  buildShareUrl,
  decodeCallSheet,
  encodeCallSheet,
  parseShareHash,
} from './share';
import type { CallSheet } from '../types';

const SAMPLE_SHEET: CallSheet = {
  schemaVersion: 1,
  shootDate: '2026-12-14',
  location: 'Fort Kochi, Kerala',
  generalCallTime: '07:00',
  scenes: [
    {
      id: 'scene-1',
      sceneNumber: '01',
      description: 'Opening scene',
      time: '07:30',
    },
  ],
  cast: [
    {
      id: 'cast-1',
      name: 'Arjun Menon',
      character: 'Rahul',
      callTime: '07:00',
    },
  ],
};

describe('share encoding and decoding', () => {
  it('encodes and decodes a call sheet accurately with URL-safe characters', () => {
    const encoded = encodeCallSheet(SAMPLE_SHEET);
    expect(encoded).toMatch(/^[A-Za-z0-9\-_]+$/);

    const decoded = decodeCallSheet(encoded);
    expect(decoded).toEqual(SAMPLE_SHEET);
  });

  it('supports Unicode text including Malayalam characters', () => {
    const unicodeSheet: CallSheet = {
      schemaVersion: 1,
      shootDate: '2026-12-14',
      location: 'ഫോർട്ട് കൊച്ചി, കേരളം',
      generalCallTime: '06:45',
      scenes: [
        {
          id: 's1',
          sceneNumber: '03A',
          description: 'ചായക്കടയിലെ സംഭാഷണം — Café scene',
          time: '09:15',
        },
      ],
      cast: [
        {
          id: 'c1',
          name: 'അർജുൻ മേനോൻ',
          character: 'രാഹുൽ',
          callTime: '07:00',
        },
      ],
    };

    const encoded = encodeCallSheet(unicodeSheet);
    const decoded = decodeCallSheet(encoded);

    expect(decoded).toEqual(unicodeSheet);
  });

  it('rejects corrupted, truncated, or schema-invalid shared payloads', () => {
    expect(decodeCallSheet('')).toBeNull();
    expect(decodeCallSheet('not-valid-base64!!!')).toBeNull();

    const wrongSchema = btoa(JSON.stringify({ schemaVersion: 2, scenes: [] }))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
    expect(decodeCallSheet(wrongSchema)).toBeNull();

    const invalidDate = btoa(
      JSON.stringify({
        ...SAMPLE_SHEET,
        shootDate: '2026-02-30',
      }),
    )
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
    expect(decodeCallSheet(invalidDate)).toBeNull();
  });

  it('parses URL hash fragments for valid, invalid, and absent sheet params', () => {
    expect(parseShareHash('')).toEqual({ status: 'none' });
    expect(parseShareHash('#other=123')).toEqual({ status: 'none' });
    expect(parseShareHash('#sheet=')).toEqual({ status: 'invalid' });
    expect(parseShareHash('#sheet=corrupted')).toEqual({ status: 'invalid' });

    const built = buildShareUrl(SAMPLE_SHEET, 'https://callsheet.vercel.app/');
    expect(built.ok).toBe(true);
    if (built.ok) {
      const hash = built.url.slice(built.url.indexOf('#'));
      const parsed = parseShareHash(hash);
      expect(parsed).toEqual({ status: 'valid', callSheet: SAMPLE_SHEET });
    }
  });

  it('returns an explicit error when the generated share URL exceeds the safe length limit', () => {
    const hugeSheet: CallSheet = {
      ...SAMPLE_SHEET,
      scenes: Array.from({ length: 260 }, (_, index) => ({
        id: `scene-${index}`,
        sceneNumber: String(index + 1).padStart(3, '0'),
        description: 'Long scene description repeating details for production schedule verification.',
        time: '09:00',
      })),
    };

    const result = buildShareUrl(hugeSheet, 'https://callsheet.vercel.app/');
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.reason).toBe('too_large');
    }
  });
});
