import type { DecryptResult, VaultCipherPayload } from '@/types';
import type { PasswordEntry } from '@/features/vault-management';
import { decryptFailed } from '@/commons/constants/alerts';
import { validateCipherPayload } from '@/commons/lib/validation/validateVaultFile';
import { normalizePasswordEntry } from '@/commons/lib/validation/validatePasswordEntry';

export const decrypt = async (
  key: CryptoKey,
  payload: VaultCipherPayload
): Promise<DecryptResult> => {
  try {
    if (
      !key ||
      !payload?.iv ||
      !payload?.data ||
      validateCipherPayload(payload)
    ) {
      return {
        status: false,
        message: decryptFailed('Key inválida'),
      };
    }

    const iv = new Uint8Array(payload.iv);
    const data = new Uint8Array(payload.data);

    const decrypted = await crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv,
      },
      key,
      data
    );

    const decoded = new TextDecoder().decode(decrypted);

    let parsedData: unknown;
    try {
      parsedData = JSON.parse(decoded);
    } catch {
      throw new Error('JSON inválido');
    }

    if (!Array.isArray(parsedData)) {
      throw new Error('Formato de bóveda inválido');
    }

    const entries = parsedData.map(normalizePasswordEntry);
    if (entries.some((entry) => entry === null)) {
      throw new Error('Formato de bóveda inválido');
    }

    return {
      status: true,
      data: entries as PasswordEntry[],
    };
  } catch (error: unknown) {
    const description =
      error instanceof Error ? error.message : 'Datos incorrectos';

    return {
      status: false,
      message: decryptFailed(description),
    };
  }
};
