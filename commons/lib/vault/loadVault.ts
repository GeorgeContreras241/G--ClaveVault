import {
  parseVaultFile,
  validateVaultFileSize,
} from '@/commons/lib/validation/validateVaultFile';

type LoadVaultParams = {
  file: File;
};

type LoadVaultResult =
  | { state: true; salt: Uint8Array; iv: Uint8Array; data: Uint8Array }
  | { state: false; error: unknown };

export const loadVault = async ({
  file,
}: LoadVaultParams): Promise<LoadVaultResult> => {
  try {
    // Se comprueba antes de leer para no cargar archivos enormes en memoria.
    const sizeError = validateVaultFileSize(file.size);
    if (sizeError) {
      return { state: false, error: new Error(sizeError) };
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    const parts = parseVaultFile(bytes);

    if (!parts) {
      return {
        state: false,
        error: new Error('El archivo no es una bóveda válida'),
      };
    }

    return { state: true, ...parts };
  } catch (error) {
    return { state: false, error };
  }
};
