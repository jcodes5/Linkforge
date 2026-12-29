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
import { authErrorMessage } from './auth-errors';
import { AuthHeading } from './auth-heading';

export function ResetPasswordForm({ token }: { token?: string }) {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!token) {
      setError('This reset link is missing its token. Request a new link.');
      return;
    }

    if (password !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }

    setPending(true);

    try {
      const result = await authClient.resetPassword({
        newPassword: password,
        token,
      });

      if (result.error) {
        setError(authErrorMessage(result.error));
        return;
      }

      router.replace('/sign-in');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to reset your password.');
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit} noValidate>
      <AuthHeading
        eyebrow="New password"
        title="Choose a new password"
        description="Sign in with the new password after saving it."
      />

      {error ? <Alert tone="error">{error}</Alert> : null}

      <Field label="New password" htmlFor="password" hint="Use 10 to 128 characters.">
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={10}
          maxLength={128}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </Field>

      <Field label="Confirm new password" htmlFor="confirm-password">
        <Input
          id="confirm-password"
          name="confirm-password"
          type="password"
          autoComplete="new-password"
          required
          minLength={10}
          maxLength={128}
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
        />
      </Field>

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? <SpinnerIcon className="h-3.5 w-3.5 animate-spin" /> : null}
        {pending ? 'Saving…' : 'Save new password'}
      </Button>

      <p className="text-center text-sm text-muted">
        Need a new link?{' '}
        <Link
          href="/forgot-password"
          className="font-semibold text-accent hover:text-accent-strong"
        >
          Request another
        </Link>
      </p>
    </form>
  );
}
