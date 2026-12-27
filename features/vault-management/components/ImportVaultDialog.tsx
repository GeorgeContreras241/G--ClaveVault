'use client';

import { useEffect, useState } from 'react';
import { Import } from '@/features/vault-management/components/icons/Import';
import { Button } from '@/commons/components/ui/button';
import { Input } from '@/commons/components/ui/input';
import { Label } from '@/commons/components/ui/label';
import type { ImportVaultDialogProps } from '@/features/vault-management';

export function ImportVaultDialog({
  fileName,
  busy,
  error,
  onCancel,
  onConfirm,
}: ImportVaultDialogProps) {
  const [password, setPassword] = useState('');

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !busy) {
        onCancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [busy, onCancel]);

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-overlay p-4"
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="import-vault-title"
        aria-describedby="import-vault-description"
        className="vault-panel w-full max-w-md rounded-xl p-5 md:p-6"
      >
        <div className="mb-4 flex items-start gap-3">
          <div className="vault-icon-frame flex h-10 w-10 shrink-0 items-center justify-center text-vault-amber">
            <Import />
          </div>
          <div>
            <h2
              id="import-vault-title"
              className="font-display text-heading font-semibold leading-heading tracking-heading"
            >
              Importar bóveda
            </h2>
            <p
              id="import-vault-description"
              className="mt-1 text-body leading-body text-muted-foreground"
            >
              Introduce la contraseña de «{fileName}» para descifrarlo y añadir
              sus contraseñas a esta bóveda.
            </p>
          </div>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!busy && password) {
              onConfirm(password);
            }
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="import-vault-password">
              Contraseña del archivo
            </Label>
            <Input
              id="import-vault-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoFocus
              autoComplete="off"
              spellCheck={false}
              disabled={busy}
              aria-invalid={Boolean(error)}
            />
            {error && (
              <p
                role="alert"
                className="text-caption leading-ui text-destructive"
              >
                {error}
              </p>
            )}
          </div>

          <div className="mt-5 flex gap-2">
            <Button
              type="button"
              variant="secondary"
              className="flex-1"
              onClick={onCancel}
              disabled={busy}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="default"
              className="flex-1"
              disabled={!password || busy}
            >
              {busy ? 'Importando…' : 'Importar'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
