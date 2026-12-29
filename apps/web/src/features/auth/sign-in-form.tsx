'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { SpinnerIcon } from '@/components/marketing/icons';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { destinationHost } from '@/features/links/format';
import { authClient } from '@/lib/auth-client';
import { safeRedirectPath } from '@/lib/navigation';
import { destinationUrlFromPath, normalizeDestinationUrl } from '@/lib/quick-shorten';
import { authErrorMessage } from './auth-errors';
import { AuthHeading } from './auth-heading';

export function SignInForm({ redirectTo }: { redirectTo?: string }) {
  const router = useRouter();
  const destination = safeRedirectPath(redirectTo);
  const pendingLink = normalizeDestinationUrl(destinationUrlFromPath(destination) ?? '');
  const pendingHost = pendingLink ? destinationHost(pendingLink) : null;
  const signUpHref =
    redirectTo && destination !== '/dashboard'
      ? `/sign-up?redirect=${encodeURIComponent(destination)}`
      : '/sign-up';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNeedsVerification(false);
    setPending(true);

    try {
      const result = await authClient.signIn.email({
        email,
        password,
      });

      if (result.error) {
        setNeedsVerification(result.error.code === 'EMAIL_NOT_VERIFIED');
        setError(authErrorMessage(result.error));
        return;
      }

      router.replace(destination);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to sign in.');
    } finally {
      setPending(false);
    }
  }

  const verifyHrefParams = new URLSearchParams({ email });
  if (destination !== '/dashboard') {
    verifyHrefParams.set('redirect', destination);
  }
  const verifyHref = `/verify-email?${verifyHrefParams.toString()}`;

  return (
    <form className="space-y-5" onSubmit={handleSubmit} noValidate>
      <AuthHeading
        eyebrow={pendingHost ? 'Almost there' : 'Welcome back'}
        title={pendingHost ? 'Sign in to finish your link' : 'Welcome back'}
        description={
          pendingHost
            ? "Sign in and we'll take you straight to your link."
            : 'Sign in to see and manage your short links.'
        }
      />

      {pendingHost ? (
        <Alert tone="info">
          Your link is waiting ({pendingHost}). Sign in to finish setting it up.
        </Alert>
      ) : null}

      {error ? (
        <Alert tone="error">
          {error}
          {needsVerification ? (
            <>
              {' '}
              <Link href={verifyHref} className="font-semibold underline">
                Resend the verification email
              </Link>
              .
            </>
          ) : null}
        </Alert>
      ) : null}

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

      <Field label="Password" htmlFor="password">
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </Field>

      <div className="flex justify-end">
        <Link
          href="/forgot-password"
          className="text-sm font-medium text-accent hover:text-accent-strong"
        >
          Forgot password?
        </Link>
      </div>

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? <SpinnerIcon className="h-3.5 w-3.5 animate-spin" /> : null}
        {pending ? 'Signing in…' : 'Sign in'}
      </Button>

      <p className="text-center text-sm text-muted">
        New to LinkForge?{' '}
        <Link href={signUpHref} className="font-semibold text-accent hover:text-accent-strong">
          Create an account
        </Link>
      </p>
    </form>
  );
}
