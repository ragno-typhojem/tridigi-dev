# Optional Firebase saves

The default export uses localStorage and makes no Firebase requests. A configured export can explicitly copy a save to or from Firestore. The economy runs locally in both builds.

1. Create a Firebase project and add a Web App.
2. Create a Firestore database and enable Google as an Authentication provider. Add the host's domain to Authentication → Settings → Authorized domains, including localhost for a local test if needed.
3. Copy the Web App config into `firebase-config.local.json`. Use the public Web App config fields in the example. Keep service-account credentials out of the browser and the repository.
4. Deploy only the included Firestore rules, using your project ID:

   ```sh
   npx firebase-tools login
   npx firebase-tools deploy --only firestore:rules --project YOUR_PROJECT_ID
   node scripts/build.mjs firebase-config.local.json
   ```

5. Serve the generated `public/` directory over HTTPS or localhost. Open Cloud saves, sign in, and choose Upload local save or Restore cloud save. Before submission, test a restore in a second browser and confirm a second account cannot read the first account's path. Rebuild the offline edition with `npm run build`.

Firestore path: `players/{uid}/saves/main`. Rules allow only the authenticated owner to get or write the named document. The document holds the schema version, JSON payload and server timestamp. Upload and restore require explicit confirmation and replace the respective snapshot. There is no automatic merge. A live Firebase project was not attached to this deliverable.

Official references:

- [Firebase JavaScript SDK setup](https://firebase.google.com/docs/web/alt-setup)
- [Google sign-in on the web](https://firebase.google.com/docs/auth/web/google-signin)
- [Cloud Firestore Security Rules](https://firebase.google.com/docs/firestore/security/rules-conditions)
