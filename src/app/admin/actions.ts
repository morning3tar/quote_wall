'use server';

import { redirect } from 'next/navigation';
import { applicationDefault, cert, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { endAdminSession, hasAdminSession, startAdminSession } from './session';

export async function signIn(_previousError: string, form: FormData) {
  const username = form.get('username');
  const password = form.get('password');

  if (typeof username !== 'string' || typeof password !== 'string'
    || !(await startAdminSession(username.trim(), password))) {
    return 'Incorrect username or password.';
  }

  redirect('/admin');
}

export async function signOut() {
  await endAdminSession();
  redirect('/admin');
}

export async function deleteQuote(id: string) {
  if (!(await hasAdminSession())) return 'You are signed out. Sign in again to delete this quote.';
  if (typeof id !== 'string' || !id || id.includes('/') || id === '.' || id === '..') {
    return 'Invalid quote ID.';
  }

  const useEmulator = process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_QUOTE_WALL_EMULATOR === '1';
  if (useEmulator && process.env.FIRESTORE_EMULATOR_HOST !== '127.0.0.1:8080') {
    return 'The local Firestore emulator is not configured on this server.';
  }

  try {
    const appName = 'quote-wall-moderation';
    const existingApp = getApps().find(app => app.name === appName);
    const serviceAccount = useEmulator
      ? undefined
      : process.env.FIREBASE_ADMIN_JSON || process.env.QUOTE_WALL_FIREBASE_SERVICE_ACCOUNT;
    const app = existingApp ?? initializeApp({
      credential: serviceAccount ? cert(JSON.parse(serviceAccount)) : applicationDefault(),
      projectId: useEmulator ? 'demo-quote-wall' : process.env.GCLOUD_PROJECT,
    }, appName);
    await getFirestore(app).collection('quotes').doc(id).delete();
    return null;
  } catch (error) {
    console.error('Admin could not delete quote:', error);
    return 'Could not delete this quote. Check the server’s Firestore connection and try again.';
  }
}
