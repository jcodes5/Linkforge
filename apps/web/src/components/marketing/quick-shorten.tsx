'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ActionLink } from '@/components/marketing/action-link';
import { ArrowRightIcon, LinkIcon, LockIcon, SpinnerIcon } from '@/components/marketing/icons';
import { Button } from '@/components/ui/button';
import { authClient } from '@/lib/auth-client';
import { cn } from '@/lib/cn';
import { authPathForNewLink, newLinkPath, normalizeDestinationUrl } from '@/lib/quick-shorten';

export function QuickShorten() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const promptRef = useRef<HTMLDivElement>(null);
  const [url, setUrl] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [accountPrompt, setAccountPrompt] = useState<string | null>(null);

  useEffect(() => {
    if (accountPrompt) {
      promptRef.current?.focus();
    }
  }, [accountPrompt]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const normalized = normalizeDestinationUrl(url);

    if (!normalized) {
      setAccountPrompt(null);
      setError('That does not look like a web address. Try something like example.com/page.');
      inputRef.current?.focus();
      return;
    }

    setPending(true);

    try {
      const session = await authClient.getSession();

      if (session.data?.user) {
        router.push(newLinkPath(normalized));
        return;
      }
    } catch {
      // If the session check fails, continue with the account prompt so the visitor keeps their link.
    } finally {
      setPending(false);
    }

    setUrl(normalized);
    setAccountPrompt(normalized);
  }

  function handleEditLink() {
    setAccountPrompt(null);
    setError(null);
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  return (
    <div className="mt-8 max-w-xl">
      <form onSubmit={handleSubmit} noValidate>
        <label
          htmlFor="quick-shorten-url"
          className="block text-xs font-semibold uppercase tracking-[0.14em] text-muted"
        >
          Paste your long link
        </label>
        <div
          className={cn(
            'mt-2 flex flex-col gap-2 rounded-2xl border bg-panel p-2 shadow-card transition-[border-color,box-shadow] duration-200 ease-out focus-within:ring-2 sm:flex-row sm:items-center',
            error
              ? 'border-danger/60 focus-within:border-danger focus-within:ring-danger/15'
              : 'border-line-strong focus-within:border-accent focus-within:ring-accent/15',
          )}
        >
          <div className="flex min-w-0 flex-1 items-center gap-2.5 px-2">
            <LinkIcon className="h-4 w-4 shrink-0 text-accent" />
            <input
              ref={inputRef}
              id="quick-shorten-url"
              name="destinationUrl"
              type="text"
              inputMode="url"
              autoComplete="url"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="https://example.com/your-long-link"
              value={url}
              onChange={(event) => {
                setUrl(event.target.value);
                if (error) {
                  setError(null);
                }
              }}
              aria-invalid={error ? true : undefined}
              aria-describedby="quick-shorten-hint"
              className="h-10 w-full min-w-0 bg-transparent text-sm text-ink outline-none placeholder:text-muted/60"
            />
          </div>
          <Button type="submit" className="group h-10 shrink-0 px-5" disabled={pending}>
            {pending ? <SpinnerIcon className="h-3.5 w-3.5 animate-spin" /> : null}
            {pending ? 'Checking…' : 'Shorten my link'}
            {pending ? null : (
              <ArrowRightIcon className="h-3.5 w-3.5 transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
            )}
          </Button>
        </div>
        <p
          key={error ? 'error' : 'hint'}
          id="quick-shorten-hint"
          role={error ? 'alert' : undefined}
          className={cn(
            'motion-soft-in mt-2.5 text-xs leading-5',
            error ? 'text-danger' : 'text-muted',
          )}
        >
          {error ?? 'Free to use. You’ll create an account to finish.'}
        </p>
      </form>

      {accountPrompt ? (
        <div
          ref={promptRef}
          role="region"
          aria-labelledby="quick-shorten-prompt-title"
          tabIndex={-1}
          className="motion-pop mt-4 rounded-2xl border border-accent/30 bg-accent-soft/60 p-5 shadow-panel outline-none"
        >
          <div className="flex items-start gap-3">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-accent/20 bg-panel text-accent">
              <LockIcon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-accent">
                One more step
              </p>
              <h2
                id="quick-shorten-prompt-title"
                className="mt-1 text-lg font-semibold tracking-[-0.02em] text-balance"
              >
                Create a free account to finish your short link
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                We&apos;ll take you straight to this link after you sign up and verify your email.
                It only takes a couple of minutes.
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-lg border border-line bg-panel px-3 py-2.5">
            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">Your link</p>
            <p className="mt-1 break-all font-mono text-xs leading-5 text-ink">{accountPrompt}</p>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <ActionLink href={authPathForNewLink('/sign-up', accountPrompt)} size="sm" withArrow>
              Create account to continue
            </ActionLink>
            <ActionLink
              href={authPathForNewLink('/sign-in', accountPrompt)}
              variant="secondary"
              size="sm"
            >
              Sign in instead
            </ActionLink>
          </div>

          <button
            type="button"
            onClick={handleEditLink}
            className="mt-3 rounded text-xs font-medium text-muted underline underline-offset-4 transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Use a different link
          </button>
        </div>
      ) : null}
    </div>
  );
}
