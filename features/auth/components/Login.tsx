'use client';
import { startAuthentication } from '@simplewebauthn/browser';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/commons/components/ui/button';
import { apiFetch } from '@/commons/lib/http/apiFetch';
import {
  describeWebAuthnError,
  getWebAuthnEnvironmentError,
} from '@/features/auth/lib/webauthnEnvironment';
import type { WebAuthnLoginProps } from '@/features/auth';

export const Login = ({ email, validateForm }: WebAuthnLoginProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleLoginWebauthn = async () => {
    if (!validateForm()) {
      return;
    }

    const environmentError = getWebAuthnEnvironmentError();
    if (environmentError) {
      setError(environmentError);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const res = await apiFetch('/api/auth/login/options', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!data.ok) {
        throw new Error(data.error);
      }

      const asseResp = await startAuthentication({ optionsJSON: data.options });

      const verificationResp = await apiFetch('/api/auth/login/verify', {
        method: 'POST',
        body: JSON.stringify({
          attResp: asseResp,
          challengeId: data.challengeId,
        }),
      });
      const verificationData = await verificationResp.json();
      if (!verificationData.ok) {
        throw new Error(verificationData.error);
      }
      router.push('/passwords');
    } catch (err) {
      if (process.env.NODE_ENV !== 'production') {
        console.error('[webauthn:login]', err);
      }
      if (err instanceof Error && err.message.includes('timed out')) {
        setError('Tiempo agotado. Inténtalo nuevamente.');
        return;
      }
      setError(describeWebAuthnError(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-1">
      <Button
        id="login-submit"
        type="button"
        onClick={handleLoginWebauthn}
        disabled={isLoading}
        variant="outline"
        className="w-full h-10"
      >
        {isLoading ? (
          <svg
            className="animate-spin h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        ) : (
          'Acceder'
        )}
      </Button>
      <div className="min-h-3 flex items-center text-center justify-center">
        {error && (
          <p
            role="alert"
            className="text-caption text-destructive leading-none text-balance"
          >
            {error}
          </p>
        )}
      </div>
    </div>
  );
};
