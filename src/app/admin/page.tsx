import Link from 'next/link';
import { AdminSignIn, QuoteModeration } from './AdminPanel';
import { signOut } from './actions';
import { hasAdminSession, isAdminConfigured } from './session';

export default async function AdminPage() {
  const signedIn = await hasAdminSession();

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-6 text-zinc-950 sm:px-8 sm:py-10">
      <div className="mx-auto max-w-3xl">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link href="/" className="inline-flex min-h-11 items-center text-sm font-medium text-blue-700 hover:underline">← Back to Quote Wall</Link>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Quote moderation</h1>
          </div>
          {signedIn && (
            <form action={signOut}>
              <button type="submit" className="min-h-11 rounded-full border border-zinc-300 bg-white px-5 text-sm font-semibold hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2">
                Sign out
              </button>
            </form>
          )}
        </header>
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-7">
          {signedIn ? <QuoteModeration /> : isAdminConfigured()
            ? <AdminSignIn />
            : <p>Admin sign-in is not configured on this server.</p>}
        </div>
      </div>
    </main>
  );
}
