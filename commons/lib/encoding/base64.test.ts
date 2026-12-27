import { describe, expect, it } from 'vitest';
import { base64ToBytes, bytesToBase64 } from '@/commons/lib/encoding/base64';

describe('base64', () => {
  it('codifica bytes conocidos', () => {
    expect(bytesToBase64(Uint8Array.from([0, 1, 2, 255]))).toBe('AAEC/w==');
  });

  it('decodifica base64 conocido', () => {
    expect(Array.from(base64ToBytes('AAEC/w=='))).toEqual([0, 1, 2, 255]);
  });

  it('hace roundtrip con más de un bloque (CHUNK_SIZE = 0x8000)', () => {
    const bytes = new Uint8Array(70_000);
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = i % 256;
    }

    expect(Array.from(base64ToBytes(bytesToBase64(bytes)))).toEqual(
      Array.from(bytes)
    );
  });
});
