'use client';
import { OfflineUnlock } from './OfflineUnlock';
import { useStoragePass } from '@/commons/storage/useStoragePass';
import { useAutoLock } from '@/features/vault-management/hooks/useAutoLock';
import type { AuthGuardProps } from '../types';

export const AuthGuard = ({ children }: AuthGuardProps) => {
  const isUnlocked = useStoragePass((state) => state.isUnlocked);
  const setIsUnlocked = useStoragePass((state) => state.setIsUnlocked);

  useAutoLock(undefined, isUnlocked);

  if (!isUnlocked) {
    return (
      <div className="flex w-full flex-1 items-center justify-center px-4 py-6">
        <div className="w-full max-w-4xl">
          <OfflineUnlock onSuccess={() => setIsUnlocked(true)} />
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
