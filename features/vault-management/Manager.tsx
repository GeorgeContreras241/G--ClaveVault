'use client';
import { useCallback, useDeferredValue, useMemo, useState } from 'react';
import { toast } from '@/commons/lib/notifications/toast';
import {
  alerts,
  confirmDeletePassword,
  saveFailed,
} from '@/commons/constants/alerts';
import { useStoragePass } from '@/commons/storage/useStoragePass';
import { VaultHeader } from '@/features/vault-management/components/VaultHeader';
import { copyToClipboard } from '@/commons/lib/password/copyToClipboard';
import { AddPassword } from '@/features/vault-management/components/AddPassword';
import { EditPassword } from '@/features/vault-management/components/EditPassword';
import { Web } from '@/features/vault-management/components/icons/Web';
import { App } from '@/features/vault-management/components/icons/App';
import { Card } from '@/features/vault-management/components/icons/Card';
import { Lock } from '@/features/vault-management/components/icons/Lock';
import { LockEmpty } from '@/features/vault-management/components/icons/LockEmpty';

import { PasswordCard } from './components/PasswordCard';

import type { PasswordEntry, ShowPasswords } from '@/features/vault-management';
import { useMode } from '@/features/vault-management/hooks/useMode';
import { commitVaultOnline } from '@/commons/lib/vault/commitVault';

type ManagerProps = {
  /** Vuelve al selector de bóvedas (solo modo online). */
  onLock?: () => void;
};

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'web':
      return <Web />;
    case 'app':
      return <App />;
    case 'card':
      return <Card />;
    default:
      return <Lock />;
  }
};

export const Manager = ({ onLock }: ManagerProps) => {
  const mode = useMode();
  const dataPassword = useStoragePass((state) => state.dataPassword);
  const setDataPasswordInit = useStoragePass(
    (state) => state.setDataPasswordInit
  );
  const setDataPasswordDelete = useStoragePass(
    (state) => state.setDataPasswordDelete
  );
  const derivedKey = useStoragePass((state) => state.derivedKey);
  const salt = useStoragePass((state) => state.salt);
  const activeVaultId = useStoragePass((state) => state.activeVaultId);
  const version = useStoragePass((state) => state.version);
  const setVersion = useStoragePass((state) => state.setVersion);
  const [searchTerm, setSearchTerm] = useState('');
  const [showPasswords, setShowPasswords] = useState<ShowPasswords>({});
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [editingPassword, setEditingPassword] = useState<PasswordEntry | null>(
    null
  );
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const togglePasswordVisibility = useCallback((id: string) => {
    setShowPasswords((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  }, []);

  const commitEntries = useCallback(
    async (entries: PasswordEntry[]): Promise<boolean> => {
      if (mode !== 'online') {
        return true;
      }

      if (!derivedKey || !salt || !activeVaultId) {
        toast.error(alerts.vaultLockedServer);
        return false;
      }

      const result = await commitVaultOnline({
        vaultId: activeVaultId,
        expectedVersion: version,
        derivedKey,
        salt,
        entries,
      });

      if (!result.ok) {
        toast.error(
          saveFailed({
            conflict: result.conflict,
            fallbackTitle: 'No se pudo guardar en el servidor',
            error: result.error,
            conflictHint: false,
          })
        );
        if (result.conflict) {
          onLock?.();
        }
        return false;
      }

      setVersion(result.version);
      return true;
    },
    [mode, activeVaultId, version, derivedKey, salt, setVersion, onLock]
  );

  const handleDeletePassword = useCallback(
    async (id: string) => {
      if (deletingId) {
        return;
      }
      setDeletingId(id);
      try {
        const previous = dataPassword;
        const next = previous.filter((p) => p.id !== id);
        const saved = await commitEntries(next);
        if (!saved) {
          return;
        }
        setDataPasswordDelete(id);
        toast.success(alerts.passwordDeleted);
      } finally {
        setDeletingId(null);
      }
    },
    [dataPassword, commitEntries, setDataPasswordDelete, deletingId]
  );

  const handleRequestDelete = useCallback(
    (id: string) => {
      const entry = dataPassword.find((p) => p.id === id);
      toast.warning(
        confirmDeletePassword(() => {
          void handleDeletePassword(id);
        }, entry?.title)
      );
    },
    [dataPassword, handleDeletePassword]
  );

  const handleToggleFavorite = useCallback(
    async (id: string) => {
      const previous = dataPassword;
      const entry = previous.find((p) => p.id === id);
      if (!entry) {
        return;
      }
      const next = previous.map((p) =>
        p.id === id ? { ...p, favorite: !p.favorite } : p
      );
      // Optimista local + rollback si el servidor rechaza (online).
      setDataPasswordInit(next);
      const saved = await commitEntries(next);
      if (!saved) {
        setDataPasswordInit(previous);
      }
    },
    [dataPassword, commitEntries, setDataPasswordInit]
  );

  const handleImportEntries = useCallback(
    async (entries: PasswordEntry[]): Promise<boolean> => {
      const entryKey = (entry: PasswordEntry) =>
        `${entry.title.trim().toLowerCase()}\u0000${entry.username
          .trim()
          .toLowerCase()}`;

      const knownKeys = new Set(dataPassword.map(entryKey));
      const knownIds = new Set(dataPassword.map((entry) => entry.id));
      const imported: PasswordEntry[] = [];

      for (const entry of entries) {
        const key = entryKey(entry);

        // Mismo título y usuario: se considera duplicado y se omite.
        if (knownKeys.has(key)) {
          continue;
        }
        knownKeys.add(key);

        let id = entry.id;
        if (!id || knownIds.has(id)) {
          id =
            typeof crypto !== 'undefined' && crypto.randomUUID
              ? crypto.randomUUID()
              : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
        }
        knownIds.add(id);
        imported.push({ ...entry, id });
      }

      if (imported.length === 0) {
        toast.info(alerts.importNoNewEntries);
        return true;
      }

      const next = [...dataPassword, ...imported];
      const saved = await commitEntries(next);

      if (!saved) {
        return false;
      }

      setDataPasswordInit(next);
      toast.success(alerts.importSuccess);
      return true;
    },
    [commitEntries, dataPassword, setDataPasswordInit]
  );

  // Índice normalizado: evita repetir `toLowerCase` de todos los campos en
  // cada tecla. Solo se recalcula cuando cambian las entradas.
  const searchIndex = useMemo(
    () =>
      dataPassword.map((entry) => ({
        entry,
        haystack: `${entry.title} ${entry.username} ${entry.url}`.toLowerCase(),
      })),
    [dataPassword]
  );

  // `useDeferredValue` deja que el input responda al instante aunque haya
  // muchas entradas y el filtrado tarde un frame en llegar.
  const deferredSearch = useDeferredValue(searchTerm);

  const filteredPasswords = useMemo(() => {
    const term = deferredSearch.trim().toLowerCase();

    return searchIndex
      .filter(({ entry, haystack }) => {
        const matchesSearch = term === '' || haystack.includes(term);
        const matchesCategory =
          selectedCategory === 'all' ||
          (selectedCategory === 'favorites'
            ? entry.favorite
            : entry.category === selectedCategory);
        return matchesSearch && matchesCategory;
      })
      .map(({ entry }) => entry);
  }, [searchIndex, deferredSearch, selectedCategory]);

  return (
    <div className="w-full flex-1">
      <div className="max-w-6xl mx-auto flex flex-col gap-4 pt-10">
        <VaultHeader
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          setSearchTerm={setSearchTerm}
          searchTerm={searchTerm}
          onLock={onLock}
          onImportEntries={handleImportEntries}
        />
        <section className="grid grid-cols-1 xl:grid-cols-[350px_minmax(0,1fr)] gap-4 lg:gap-6">
          <section>
            {editingPassword ? (
              <EditPassword
                key={editingPassword.id}
                password={editingPassword}
                onClose={() => setEditingPassword(null)}
                onLock={onLock}
              />
            ) : (
              <AddPassword onLock={onLock} />
            )}
          </section>

          <div className="w-full min-w-0">
            <div className="vault-scroll space-y-2 lg:max-h-[calc(100dvh-22rem)] lg:overflow-y-auto lg:overscroll-contain lg:pr-2">
              {filteredPasswords.map((password) => (
                <PasswordCard
                  key={password.id}
                  password={password}
                  showPassword={Boolean(showPasswords[password.id])}
                  onTogglePasswordVisibility={togglePasswordVisibility}
                  onCopyToClipboard={copyToClipboard}
                  onEditPassword={setEditingPassword}
                  onDeletePassword={handleRequestDelete}
                  onToggleFavorite={handleToggleFavorite}
                  getCategoryIcon={getCategoryIcon}
                />
              ))}
            </div>
            {filteredPasswords?.length === 0 && (
              <div className="vault-panel rounded-xl flex flex-col items-center justify-center p-10 text-center">
                <div className="vault-icon-frame w-12 h-12 mb-4">
                  <LockEmpty />
                </div>
                <h3 className="font-display text-heading font-semibold leading-heading tracking-heading mb-2">
                  No se encontraron contraseñas
                </h3>
                <p className="text-body leading-body text-muted-foreground max-w-sm">
                  {searchTerm
                    ? 'Intenta con otra búsqueda'
                    : 'Agrega tu primera contraseña para comenzar'}
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
