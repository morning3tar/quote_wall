# Quote Wall

A real-time quote sharing application built with Next.js and Firebase.

## Features

- Real-time quote updates
- iMessage-style interface
- RTL support for multiple languages
- Mobile-responsive design
- Modern glass-morphism UI

## Tech Stack

- Next.js
- Firebase
- TailwindCSS
- Framer Motion

## Deployment

1. Fork or clone this repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env.local` file with your Firebase configuration:
   ```
   NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
   ```
4. Deploy to Vercel:
   ```bash
   npx vercel
   ```

## Development

To run locally:

```bash
npm run dev
```

Visit `http://localhost:3000`.

## Admin quote moderation

Moderators sign in at `/admin` with the app’s own username and password. You do **not** need to enable Firebase Authentication. The one-time Google Cloud setup is for the server to delete quotes from Firestore.

### Set up the live site on Vercel

1. **Create the server credential.** Open [Google Cloud Service Accounts for quotewall-6cca6](https://console.cloud.google.com/iam-admin/serviceaccounts?project=quotewall-6cca6). Create a service account named `quote-wall-moderation` and grant it **Cloud Datastore User** (`roles/datastore.user`). Open that account → **Keys → Add key → Create new key → JSON**. Google Cloud downloads the key file. If your organization blocks JSON keys, use an Application Default Credentials identity with the same Firestore permissions instead.
2. **Set the production variables.** In your Quote Wall project on Vercel, open **Settings → Environment Variables** and add the following to **Production**. Keep the password, session secret, and JSON out of source control and chat; do not add `NEXT_PUBLIC_` to any of the names.

   | Variable | Value |
   | --- | --- |
   | `QUOTE_WALL_ADMIN_USERNAME` | The username you want to enter at `/admin`, for example `admin` |
   | `QUOTE_WALL_ADMIN_PASSWORD` | A new, unique password you choose |
   | `QUOTE_WALL_ADMIN_SESSION_SECRET` | The output of `openssl rand -hex 32` |
   | `FIREBASE_ADMIN_JSON` | The full contents of the downloaded JSON key (omit if using Application Default Credentials) |

3. **Publish Firestore rules.** In [Firebase Firestore](https://console.firebase.google.com/project/quotewall-6cca6/firestore), open **Rules** and publish [`firestore.rules`](./firestore.rules). These rules keep public posting and reading available but prevent direct browser deletions. If the live rules also cover other collections, preserve those rules and update the `quotes` rules rather than replacing the entire file. Remove any overlapping rule that would still allow browsers to delete quotes.
4. **Deploy this version.** For a Git-connected Vercel project, push the changes to its configured production branch; redeploying an older revision won’t include the new `/admin` code. If this code is already deployed and you only changed variables, redeploy the current production revision. Then visit `https://your-site/admin`, sign in, and test deletion on a quote you added for that purpose.

### Local demo without Firebase credentials

Configure these server-only variables in `.env.local` for development:

```dotenv
QUOTE_WALL_ADMIN_USERNAME=admin
QUOTE_WALL_ADMIN_PASSWORD=
QUOTE_WALL_ADMIN_SESSION_SECRET=
```

Set a unique password and run `openssl rand -hex 32` to generate the session secret. Keep these values out of source control and don’t prefix them with `NEXT_PUBLIC_`.

With the Firebase CLI and Java installed, start the local Firestore emulator with `firebase emulators:start --only firestore --project demo-quote-wall`. In a separate terminal, run `NEXT_PUBLIC_QUOTE_WALL_EMULATOR=1 FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 GCLOUD_PROJECT=demo-quote-wall npm run dev`. Submit a test quote at `/`, then sign in to `/admin` and delete it. The emulator keeps those test quotes separate from your live wall.
