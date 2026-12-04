export const SALT_BYTES = 16;
export const IV_BYTES = 12;
export const GCM_TAG_BYTES = 16;
export const MIN_DATA_BYTES = GCM_TAG_BYTES;
export const MIN_VAULT_FILE_BYTES = SALT_BYTES + IV_BYTES + MIN_DATA_BYTES;
export const MAX_VAULT_FILE_BYTES = 10 * 1024 * 1024;

export type VaultBytes = {
  salt: Uint8Array;
  iv: Uint8Array;
  data: Uint8Array;
};

export type VaultCipherBytes = {
  iv: ArrayLike<number>;
  data: ArrayLike<number>;
};

/** Valida las piezas que consume AES-GCM (sin salt). */
export function validateCipherPayload({
  iv,
  data,
}: VaultCipherBytes): string | null {
  if (iv.length !== IV_BYTES) {
    return `El IV debe tener ${IV_BYTES} bytes`;
  }

  if (data.length < MIN_DATA_BYTES) {
    return `Los datos cifrados deben tener al menos ${MIN_DATA_BYTES} bytes`;
  }

  return null;
}

/** Devuelve el primer error, o `null` si las tres piezas son válidas. */
export function validateVaultParts({
  salt,
  ...cipher
}: VaultBytes): string | null {
  if (salt.length !== SALT_BYTES) {
    return `El salt debe tener ${SALT_BYTES} bytes`;
  }

  return validateCipherPayload(cipher);
}

/** Devuelve el primer error de tamaño, o `null` si el archivo es aceptable. */
export function validateVaultFileSize(size: number): string | null {
  if (size < MIN_VAULT_FILE_BYTES) {
    return 'El archivo es demasiado pequeño para ser una bóveda';
  }

  if (size > MAX_VAULT_FILE_BYTES) {
    return 'El archivo es demasiado grande (máximo 10 MB)';
  }

  return null;
}

/**
 * Trocea un `.enc` completo: salt (0–16), iv (16–28) y datos (28–final).
 * Devuelve `null` si el tamaño o alguna pieza no son válidos.
 */
export function parseVaultFile(bytes: Uint8Array): VaultBytes | null {
  if (validateVaultFileSize(bytes.length)) {
    return null;
  }

  const parts: VaultBytes = {
    salt: bytes.slice(0, SALT_BYTES),
    iv: bytes.slice(SALT_BYTES, SALT_BYTES + IV_BYTES),
    data: bytes.slice(SALT_BYTES + IV_BYTES),
  };

  return validateVaultParts(parts) ? null : parts;
}
