'use client';
import { useRef, useState } from 'react';
import { KeyRound, LogOut } from 'lucide-react';
import { Export } from '@/features/vault-management/components/icons/Export';
import { Import } from '@/features/vault-management/components/icons/Import';
import { ImportVaultDialog } from '@/features/vault-management/components/ImportVaultDialog';
import { Search } from '@/features/vault-management/components/icons/Search';
import { Button } from '@/commons/components/ui/button';
import { useStoragePass } from '@/commons/storage/useStoragePass';
import { ThemeToggle } from '@/commons/components/shared/ThemeToggle';
import { CATEGORY_BUTTONS } from '@/commons/constants/categoryButtons';
import { alerts } from '@/commons/constants/alerts';
import { toast } from '@/commons/lib/notifications/toast';
import { validateVaultFileSize } from '@/commons/lib/validation/validateVaultFile';
import { VaultHeaderProps } from '@/features/vault-management';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/commons/lib/http/apiFetch';
import { useMode } from '@/features/vault-management/hooks/useMode';

export const VaultHeader = ({
  setSearchTerm,
  setSelectedCategory,
  selectedCategory,
  searchTerm,
  onLock,
  onImportEntries,
}: VaultHeaderProps) => {
  const router = useRouter();
  const mode = useMode();
  const handleExport = useStoragePass((state) => state.handleExport);
  const decryptVaultFile = useStoragePass((state) => state.decryptVaultFile);
  const handleReset = useStoragePass((state) => state.handleReset);
  const resetSession = useStoragePass((state) => state.resetSession);
  const dataPassword = useStoragePass((state) => state.dataPassword);
  const activeVaultName = useStoragePass((state) => state.activeVaultName);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importError, setImportError] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImportFileChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const selected = event.target.files?.[0];
    event.target.value = '';

    if (!selected) {
      return;
    }

    if (!selected.name.toLowerCase().endsWith('.enc')) {
      toast.error(alerts.importFileTypeError);
      return;
    }

    const sizeError = validateVaultFileSize(selected.size);
    if (sizeError) {
      toast.error({ title: sizeError, duration: 5000 });
      return;
    }

    setImportError('');
    setImportFile(selected);
  };

  const handleImportCancel = () => {
    if (isImporting) {
      return;
    }

    setImportFile(null);
    setImportError('');
  };

  const handleImportConfirm = async (password: string) => {
    if (!importFile || isImporting) {
      return;
    }

    setIsImporting(true);
    setImportError('');

    try {
      const result = await decryptVaultFile(importFile, password);

      if (!result.state || !result.decryptedData) {
        setImportError(
          result.message?.title ?? 'No se pudo importar el archivo'
        );
        return;
      }

      const saved = await onImportEntries(result.decryptedData);

      if (!saved) {
        setImportError('No se pudieron guardar las contraseñas importadas.');
        return;
      }

      setImportFile(null);
    } finally {
      setIsImporting(false);
    }
  };

  const handleLogout = async () => {
    if (isLoggingOut) {
      return;
    }

    setIsLoggingOut(true);
    try {
      if (mode === 'online') {
        try {
          // Sin esto la cookie seguiría viva hasta 30 minutos.
          await apiFetch('/api/auth/login/logout', { method: 'POST' });
        } catch {
          // La sesión local se limpia igualmente.
        }
        await resetSession();
        router.push('/online');
      } else {
        await handleReset();
        router.push('/offline');
      }
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <>
      <header className="vault-panel rounded-xl p-4 md:p-6">
        <div className="flex flex-row justify-between items-center mb-4">
          <h1 className="font-display text-display-md md:text-display-lg font-semibold leading-heading md:leading-display tracking-heading md:tracking-display">
            {activeVaultName ?? 'Clave vault'}
          </h1>
          <article className="flex flex-wrap items-center justify-end gap-2">
            <ThemeToggle className="h-5 w-5" />
            {mode === 'online' && onLock && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onLock}
                aria-label="Cambiar bóveda"
              >
                <KeyRound className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Cambiar bóveda</span>
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleExport(dataPassword)}
              aria-label="Exportar bóveda"
            >
              <span aria-hidden="true">
                <Export />
              </span>
              <span className="hidden sm:inline">Exportar</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Importar bóveda"
            >
              <span aria-hidden="true">
                <Import />
              </span>
              <span className="hidden sm:inline">Importar</span>
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".enc"
              className="hidden"
              onChange={handleImportFileChange}
              aria-hidden="true"
              tabIndex={-1}
            />

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isLoggingOut}
              onClick={() => void handleLogout()}
              aria-label={mode === 'online' ? 'Cerrar sesión' : 'Salir'}
            >
              {isLoggingOut ? (
                <div
                  className="h-4 w-4 border-b-2 rounded-full border-current animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <>
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">
                    {mode === 'online' ? 'Cerrar sesión' : 'Salir'}
                  </span>
                </>
              )}
            </Button>
          </article>
        </div>

        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar contraseñas..."
            aria-label="Buscar contraseñas"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-3 py-2.5 text-body leading-ui bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-vault-amber/30 focus:border-vault-amber transition-all"
          />
        </div>

        <div className="flex gap-2 flex-wrap">
          {CATEGORY_BUTTONS.map((button) => (
            <Button
              key={button.id}
              variant={
                selectedCategory === button.value ? 'default' : 'outline'
              }
              size="sm"
              onClick={() => setSelectedCategory(button.value)}
              className={
                selectedCategory === button.value
                  ? 'bg-vault-amber text-vault-amber-foreground hover:bg-vault-amber/80'
                  : ''
              }
            >
              {button.label}
            </Button>
          ))}
        </div>
      </header>

      {importFile && (
        <ImportVaultDialog
          fileName={importFile.name}
          busy={isImporting}
          error={importError}
          onCancel={handleImportCancel}
          onConfirm={(password) => void handleImportConfirm(password)}
        />
      )}
    </>
  );
};
