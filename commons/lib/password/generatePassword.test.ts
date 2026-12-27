import { describe, expect, it } from 'vitest';
import { generatePassword } from '@/commons/lib/password/generatePassword';

describe('generatePassword', () => {
  it('devuelve null si no hay ningún conjunto de caracteres', () => {
    expect(
      generatePassword({
        length: 16,
        includeUppercase: false,
        includeLowercase: false,
        includeNumbers: false,
        includeSymbols: false,
      })
    ).toBeNull();
  });

  it('limita la longitud al rango [8, 64]', () => {
    const short = generatePassword({
      length: 2,
      includeUppercase: false,
      includeLowercase: true,
      includeNumbers: false,
      includeSymbols: false,
    });
    expect(short).toHaveLength(8);

    const long = generatePassword({
      length: 200,
      includeUppercase: true,
      includeLowercase: true,
      includeNumbers: true,
      includeSymbols: true,
    });
    expect(long).toHaveLength(64);
  });

  it('usa solo los conjuntos seleccionados', () => {
    const password = generatePassword({
      length: 24,
      includeUppercase: false,
      includeLowercase: false,
      includeNumbers: true,
      includeSymbols: false,
    });

    expect(password).toMatch(/^[0-9]{24}$/);
  });
});
