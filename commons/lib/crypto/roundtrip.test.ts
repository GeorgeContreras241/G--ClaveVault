import { describe, expect, it } from 'vitest';
import { deriveKey } from '@/commons/lib/crypto/kdfKey';
import { encrypt } from '@/commons/lib/crypto/encryptData';
import { decrypt } from '@/commons/lib/crypto/decryptData';
import { generateSalt } from '@/commons/lib/crypto/generateSalt';
import type { PasswordEntry } from '@/types';

const entries: PasswordEntry[] = [
  {
    id: '1',
    title: 'Correo',
    username: 'usuario@example.com',
    password: 'S3cr3t!Passw0rd',
    url: 'https://mail.example.com',
    category: 'web',
    favorite: true,
  },
  {
    id: '2',
    title: 'Banco',
    username: 'cliente',
    password: 'Otr@Clave#2026',
    url: '',
    category: 'app',
    favorite: false,
  },
];

describe('cifrado AES-GCM de la bóveda', () => {
  it('cifra y descifra las entradas con la misma clave', async () => {
    const salt = await generateSalt();
    const key = await deriveKey('frase-de-prueba-segura', salt);

    const encrypted = await encrypt(key, entries);
    const result = await decrypt(key, encrypted);

    expect(result.status).toBe(true);
    if (result.status) {
      expect(result.data).toEqual(entries);
    }
  });

  it('devuelve error al descifrar con una clave distinta', async () => {
    const salt = await generateSalt();
    const key = await deriveKey('frase-de-prueba-segura', salt);
    const wrongKey = await deriveKey('otra-frase-distinta', salt);

    const encrypted = await encrypt(key, entries);
    const result = await decrypt(wrongKey, encrypted);

    expect(result.status).toBe(false);
  });

  it('rechaza un salt con longitud incorrecta', async () => {
    await expect(deriveKey('clave', new Uint8Array(8))).rejects.toThrow(
      /salt debe tener/
    );
  });
});
