'use client';
import { create } from 'zustand';
import { encrypt } from '@/commons/lib/crypto/encryptData';
import { buildVaultFile } from '@/commons/lib/vault/saveVault';
import { deriveKey } from '@/commons/lib/crypto/kdfKey';
import { loadVault } from '@/commons/lib/vault/loadVault';
import { decrypt } from '@/commons/lib/crypto/decryptData';
import { validateVaultParts } from '@/commons/lib/validation/validateVaultFile';
import { toast } from '@/commons/lib/notifications/toast';
import { alerts } from '@/commons/constants/alerts';
import type { PassStorage, ImportResult } from '@/types';
import type { PasswordEntry } from '@/features/vault-management';

/** Nombre de archivo seguro y reconocible para la bóveda exportada. */
function toFileSlug(name: string | null): string {
  const slug = (name ?? 'clavevault')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return slug || 'clavevault';
}

/** Descifra un `.enc` sin tocar la sesión activa (salt/derivedKey). */
async function readVaultFile(
  file: File,
  password: string
): Promise<ImportResult> {
  try {
    const vaultData = await loadVault({ file });

    if (!vaultData.state) {
      return {
        state: false,
        message: alerts.importReadError,
      };
    }

    const { salt, iv, data } = vaultData;

    if (validateVaultParts({ salt, iv, data })) {
      return {
        state: false,
        message: alerts.importInvalidFormat,
      };
    }

    let drvKey: CryptoKey;
    try {
      drvKey = await deriveKey(password, salt);
    } catch {
      return {
        state: false,
        message: alerts.importDeriveError,
      };
    }

    const decryptedData = await decrypt(drvKey, { iv, data });

    if (!decryptedData.status) {
      return { state: false, message: decryptedData.message };
    }

    return {
      state: true,
      decryptedData: decryptedData.data,
      salt,
      drcKey: drvKey,
    };
  } catch {
    return {
      state: false,
      message: alerts.importProcessError,
    };
  }
}

export const useStoragePass = create<PassStorage>((set, get) => ({
  salt: null,
  derivedKey: null,
  dataPassword: [],
  isUnlocked: false,
  version: 1,
  vaults: [],
  activeVaultId: null,
  activeVaultName: null,

  setDataPasswordInit: (data: PasswordEntry[]) => set({ dataPassword: data }),
  setDataPasswordUpdate: (data) =>
    set((state) => ({ dataPassword: [...state.dataPassword, data] })),
  setDataPasswordEdit: (data) =>
    set((state) => ({
      dataPassword: state.dataPassword.map((item) =>
        item.id === data.id ? data : item
      ),
    })),
  setDataPasswordFavorite: (id) =>
    set((state) => ({
      dataPassword: state.dataPassword.map((item) =>
        item.id === id ? { ...item, favorite: !item.favorite } : item
      ),
    })),
  setDataPasswordDelete: (id) =>
    set((state) => ({
      dataPassword: state.dataPassword.filter((item) => item.id !== id),
    })),
  setDerivedKey: (key) => set({ derivedKey: key }),
  setSalt: (salt) => set({ salt }),
  setIsUnlocked: (value) => set({ isUnlocked: value }),
  setVersion: (version) => set({ version }),
  setVaults: (vaults) => set({ vaults }),
  setActiveVault: (vault) =>
    set({
      activeVaultId: vault?.id ?? null,
      activeVaultName: vault?.name ?? null,
    }),
  clearActiveVault: () => set({ activeVaultId: null, activeVaultName: null }),

  handleExport: async (dataPassword) => {
    const { derivedKey, salt, activeVaultName } = get();

    try {
      if (!derivedKey) {
        toast.error(alerts.exportKeyError);

        return;
      }

      if (!salt) {
        toast.error(alerts.exportSaltError);
        return;
      }

      const encrypted = await encrypt(derivedKey, dataPassword);
      const { iv, data } = encrypted;

      if (!iv || !data) {
        toast.error(alerts.encryptError);
        return;
      }

      const vaultFile = buildVaultFile(salt, iv, data);
      if (!vaultFile) {
        toast.error(alerts.exportFormatError);
        return;
      }

      const blob = new Blob([vaultFile.slice()], {
        type: 'application/octet-stream',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${toFileSlug(activeVaultName)}.enc`;
      // Algunos navegadores ignoran el click si el ancla no está en el DOM,
      // y revocar el object URL de inmediato cancela la descarga.
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);

      toast.success(alerts.exportSuccess);
    } catch {
      toast.error(alerts.exportFileError);
    }
  },

  decryptVaultFile: (file, password) => readVaultFile(file, password),

  handleImport: async (file, password): Promise<ImportResult> => {
    const result = await readVaultFile(file, password);

    if (result.state && result.salt && result.drcKey) {
      set({ salt: result.salt, derivedKey: result.drcKey });
    }

    return result;
  },

  handleReset: async () => {
    // Bloquea la bóveda activa pero conserva la lista para el selector.
    set({
      isUnlocked: false,
      salt: null,
      derivedKey: null,
      dataPassword: [],
      version: 1,
      activeVaultId: null,
      activeVaultName: null,
    });
  },

  resetSession: async () => {
    // Cierre de sesión: además de la bóveda, olvida la lista de metadatos.
    set({
      isUnlocked: false,
      salt: null,
      derivedKey: null,
      dataPassword: [],
      version: 1,
      activeVaultId: null,
      activeVaultName: null,
      vaults: [],
    });
  },
}));
