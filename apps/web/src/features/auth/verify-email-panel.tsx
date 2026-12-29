'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { SpinnerIcon } from '@/components/marketing/icons';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { authClient } from '@/lib/auth-client';
import { safeRedirectPath } from '@/lib/navigation';
import { authErrorMessage } from './auth-errors';
import { AuthHeading } from './auth-heading';

function verifiedCallbackPath(destination: string): string {
  const params = new URLSearchParams({ verified: '1' });

  if (destination !== '/dashboard') {
    params.set('redirect', destination);
  }

  return `/verify-email?${params.toString()}`;
}

export function VerifyEmailPanel({
  initialEmail,
  verified,
  callbackError,
  redirectTo,
}: {
  initialEmail?: string;
  verified: boolean;
  callbackError?: string;
  redirectTo?: string;
}) {
  const router = useRouter();
  const destination = safeRedirectPath(redirectTo);
  const signInHref =
    destination === '/dashboard'
      ? '/sign-in'
      : `/sign-in?redirect=${encodeURIComponent(destination)}`;
  const signUpHref =
    destination === '/dashboard'
      ? '/sign-up'
      : `/sign-up?redirect=${encodeURIComponent(destination)}`;
  const [email, setEmail] = useState(initialEmail ?? '');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(callbackError ?? null);
  const [pending, setPending] = useState(false);

  async function handleResend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setPending(true);

    try {
      const callbackURL = new URL(
        verifiedCallbackPath(destination),
        window.location.origin,
      ).toString();
      const result = await authClient.sendVerificationEmail({
        email,
        callbackURL,
      });

      if (result.error) {
        setError(authErrorMessage(result.error));
        return;
      }

      setMessage('A fresh verification link is on its way.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to resend the email.');
    } finally {
      setPending(false);
    }
  }

  if (verified) {
    return (
      <div className="space-y-5">
        <AuthHeading
          eyebrow="Email verification"
          title="Email verified"
          description="Your account is ready. Sign in to continue."
        />

        <Alert tone="success">Verification complete.</Alert>

        <Button className="w-full" onClick={() => router.push(signInHref)}>
          Continue to sign in
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <AuthHeading
        eyebrow="Email verification"
        title="Check your email"
        description="Verify your email before signing in. If it has not arrived, you can send another link."
      />

      {error ? <Alert tone="error">{error}</Alert> : null}
      {message ? <Alert tone="success">{message}</Alert> : null}

      <form className="space-y-5" onSubmit={handleResend} noValidate>
        <Field label="Email" htmlFor="email">
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </Field>

        <Button type="submit" variant="secondary" className="w-full" disabled={pending}>
          {pending ? <SpinnerIcon className="h-3.5 w-3.5 animate-spin" /> : null}
          {pending ? 'Sending…' : 'Resend verification email'}
        </Button>
      </form>

      {process.env.NODE_ENV !== 'production' ? (
        <p className="rounded-lg border border-dashed border-line px-3 py-2 text-xs leading-5 text-muted">
          Local development: the verification link is printed in the API process logs.
        </p>
      ) : null}

      <p className="text-center text-sm text-muted">
        Already verified?{' '}
        <Link href={signInHref} className="font-semibold text-accent hover:text-accent-strong">
          Sign in
        </Link>
        {' · '}
        <Link href={signUpHref} className="font-semibold text-accent hover:text-accent-strong">
          Create an account
        </Link>
      </p>
    </div>
  );
}
