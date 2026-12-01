import { Manager } from '@/features/vault-management/Manager';
import { AuthGuard } from '@/features/offline';

export default function OfflinePage() {
  return (
    <AuthGuard>
      <Manager />
    </AuthGuard>
  );
}
