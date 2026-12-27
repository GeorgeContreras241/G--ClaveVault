import { SALT_BYTES } from '@/commons/lib/validation/validateVaultFile';

/** Salt aleatorio del tamaño que exige PBKDF2. */
export const generateSalt = async () =>
  crypto.getRandomValues(new Uint8Array(SALT_BYTES));
