import { describe, expect, it } from 'vitest';
import { validatePassword } from '@/commons/lib/validation/validatePassword';

describe('validatePassword', () => {
  it('rechaza vacío y valores no string', () => {
    expect(validatePassword('').success).toBe(false);
    expect(validatePassword('').error).toContain('requerida');
    expect(validatePassword(null).success).toBe(false);
  });

  it('rechaza contraseñas por debajo del mínimo', () => {
    const result = validatePassword('abc');
    expect(result.success).toBe(false);
    expect(result.error).toContain('Mínimo 8 caracteres');
  });

  it('acepta una contraseña fuerte en modo strict', () => {
    const result = validatePassword('Kj8#mP2$vL9@qR4!', { strict: true });
    expect(result.success).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it('marca contraseñas comunes como advertencia y como error en strict', () => {
    const loose = validatePassword('password');
    expect(loose.success).toBe(true);
    expect(loose.warnings.join(' ')).toContain('más usadas');

    const strict = validatePassword('password', { strict: true });
    expect(strict.success).toBe(false);
  });

  it('detecta secuencias como abcd o 1234', () => {
    const result = validatePassword('abcd1234');
    expect(result.warnings.join(' ')).toContain('secuencias');
  });
});
