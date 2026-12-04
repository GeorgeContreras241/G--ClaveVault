import type { EncryptResult } from '@/types';
import type { PasswordEntry } from '@/features/vault-management';
import { IV_BYTES } from '@/commons/lib/validation/validateVaultFile';

export const encrypt = async (
  key: CryptoKey,
  data: PasswordEntry[]
): Promise<EncryptResult> => {
  if (!crypto?.subtle) {
    throw new Error('Web Crypto API no soportada');
  }

  if (!key) {
    throw new Error('La key es requerida');
  }

  try {
    const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));

    const encodedData = new TextEncoder().encode(JSON.stringify(data));

    const encryptedBuffer = await crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv,
      },
      key,
      encodedData
    );

    const encryptedArray = new Uint8Array(encryptedBuffer);

    return {
      iv,
      data: encryptedArray,
    };
  } catch (error) {
    console.error('Error encryptando datos:', error);
    throw new Error('No se pudieron encryptar los datos');
  }
};
