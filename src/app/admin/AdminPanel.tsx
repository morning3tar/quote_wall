'use client';

import { useActionState, useEffect, useState } from 'react';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Quote } from '@/types';
import { deleteQuote, signIn } from './actions';

const buttonClass = 'inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50';

export function QuoteModeration() {
  const [quotes, setQuotes] = useState<Quote[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteStatus, setDeleteStatus] = useState('');

  useEffect(() => {
    const newestFirst = query(collection(db, 'quotes'), orderBy('created_at', 'desc'));
    return onSnapshot(newestFirst, (snapshot) => {
      setQuotes(snapshot.docs.map((quote) => ({ ...quote.data(), id: quote.id }) as Quote));
    }, (error) => {
      console.error('Admin could not load quotes:', error);
      setLoadError(true);
    });
  }, []);

  async function removeQuote(quote: Quote) {
    if (deleting || !window.confirm(`Permanently delete the quote by ${quote.full_name}?`)) return;

    setDeleting(true);
    setDeleteStatus('Deleting quote…');

    try {
      const error = await deleteQuote(quote.id);
      setDeleteStatus(error ?? 'Quote deleted.');
    } catch (error) {
      console.error('Admin could not delete quote:', error);
      setDeleteStatus('Could not delete this quote. Check your access and try again.');
    } finally {
      setDeleting(false);
    }
  }

  if (loadError) return <p role="alert">Could not load quotes. Refresh the page to try again.</p>;
  if (!quotes) return <p role="status">Loading quotes…</p>;

  return (
    <section aria-labelledby="latest-quotes">
      <div className="flex items-baseline justify-between gap-4 border-b border-zinc-200 pb-4">
        <h2 id="latest-quotes" className="text-lg font-semibold">Latest quotes</h2>
        <span className="text-sm text-zinc-600">{quotes.length} {quotes.length === 1 ? 'quote' : 'quotes'}</span>
      </div>
      <p role="status" className={deleteStatus ? 'mt-4 text-sm text-zinc-700' : 'sr-only'}>{deleteStatus}</p>
      {quotes.length === 0 ? (
        <p className="py-6 text-zinc-600">No quotes to moderate yet.</p>
      ) : (
        <ul className="divide-y divide-zinc-200">
          {quotes.map((quote) => (
            <li key={quote.id} className="flex flex-col items-start gap-4 py-5 sm:flex-row sm:justify-between">
              <div className="min-w-0 flex-1">
                <p dir="auto" className="break-words text-start font-semibold">{quote.full_name}</p>
                {quote.created_at && (
                  <p className="mt-0.5 text-xs text-zinc-600">{quote.created_at.toDate().toLocaleString()}</p>
                )}
                <p dir="auto" className="mt-2 whitespace-pre-wrap break-words text-start text-zinc-800">{quote.quote}</p>
              </div>
              <button
                type="button"
                aria-label={`Delete quote by ${quote.full_name}`}
                disabled={deleting}
                onClick={() => void removeQuote(quote)}
                className={`${buttonClass} shrink-0 border border-red-200 text-red-800 hover:bg-red-50`}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function AdminSignIn() {
  const [error, formAction, pending] = useActionState(signIn, '');

  return (
    <form action={formAction} className="max-w-sm space-y-4">
      <label className="block text-sm font-medium">
        Username
        <input name="username" type="text" autoComplete="username" autoCapitalize="none" required className="message-input mt-1.5 block w-full px-3 py-2.5 text-base font-normal" />
      </label>
      <label className="block text-sm font-medium">
        Password
        <input name="password" type="password" autoComplete="current-password" required className="message-input mt-1.5 block w-full px-3 py-2.5 text-base font-normal" />
      </label>
      <button type="submit" disabled={pending} className={`${buttonClass} bg-blue-700 text-white hover:bg-blue-800`}>
        {pending ? 'Signing in…' : 'Sign in'}
      </button>
      {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
    </form>
  );
}
