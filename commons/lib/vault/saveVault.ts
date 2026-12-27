import {
  IV_BYTES,
  SALT_BYTES,
  validateVaultParts,
} from '@/commons/lib/validation/validateVaultFile';

export const buildVaultFile = (
  salt: Uint8Array,
  iv: Uint8Array,
  data: Uint8Array
): Uint8Array | null => {
  if (validateVaultParts({ salt, iv, data })) {
    return null;
  }

  const buffer: Uint8Array = new Uint8Array(
    salt.length + iv.length + data.length
  );

  buffer.set(salt, 0);
  buffer.set(iv, SALT_BYTES);
  buffer.set(data, SALT_BYTES + IV_BYTES);

  return buffer;
};
