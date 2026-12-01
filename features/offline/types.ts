import type { ReactNode } from 'react';

export interface AuthGuardProps {
  children: ReactNode;
}

/** Confirma el desbloqueo para que el guardia muestre la bóveda. */
export interface OfflineUnlockProps {
  onSuccess: (value: boolean) => void;
}
