import { describe, expect, it } from 'vitest';
import {
  isSafeHttpUrl,
  validateUrl,
} from '@/commons/lib/validation/validateUrl';

describe('validateUrl', () => {
  it('acepta URLs http/https y cadena vacía', () => {
    expect(validateUrl('https://example.com/login')).toBeNull();
    expect(validateUrl('http://localhost:3000')).toBeNull();
    expect(validateUrl('   ')).toBeNull();
  });

  it('rechaza esquemas peligrosos', () => {
    expect(validateUrl('javascript:alert(1)')).toBe(
      'Solo se permiten URLs http o https'
    );
    expect(validateUrl('data:text/html,hola')).toBe(
      'Solo se permiten URLs http o https'
    );
  });

  it('rechaza textos que no son URLs', () => {
    expect(validateUrl('no es una url')).toBe('URL inválida');
  });

  it('isSafeHttpUrl solo acepta http/https no vacías', () => {
    expect(isSafeHttpUrl('https://example.com')).toBe(true);
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpUrl('')).toBe(false);
    expect(isSafeHttpUrl(null)).toBe(false);
    expect(isSafeHttpUrl(undefined)).toBe(false);
  });
});
