# Moni admin and member access

The new account system is opt-in. With `MONI_ADMIN_PASSWORD_HASH` absent, the previous owner sign-in still works and the Users control is hidden. Do not give a member the old owner code or the new admin password.

## Enable on Render

1. Keep `MONI_BACKEND=supabase`, the current Supabase environment, and `JWT_SECRET`. Generate a **new, unique admin passphrase**, at least 12 characters and no more than 72 UTF-8 bytes. Do not reuse the shared portal code.
2. From a trusted local terminal under `server`, supply that passphrase as the temporary process variable `MONI_NEW_ADMIN_CODE` and run `npm run admin:hash`. Use masked input. Copy only the bcrypt result into Render as `MONI_ADMIN_PASSWORD_HASH`. Clear the temporary process variable when done. Do not save the plaintext or hash in Git or frontend environment variables.
3. Deploy. On startup the backend verifies the hash configuration and creates the private member-account table. Existing sessions are intentionally invalidated by the change. Select **Admin**, enter the existing Birthday ID and **new** admin passphrase.
4. Open the gold **Users** star beside Logout. Create each member with an individual username and password. A new account starts without world access. Switch on only the pages they should see, and give the password to that person privately. They select **Member**, enter the same Birthday ID and their own username/password. Resetting the password or suspending the account invalidates the old session. Changing permissions takes effect at the next server request.
5. Check a member with only Moments Planet can upload to an existing folder, cannot rename or delete, and cannot load the admin page or a disabled world's URL. Only the admin manages folders, edits Future Orbit, deletes files or manages member accounts. Keep the new setting when redeploying.

The seven gates are Gallery, Moments Planet, Parallel Universe, Birthday Quest, Future Orbit, Memory Timeline and Letter Vault. Browser-only pages are route gated; assets already bundled in the public site are not made private by adding permissions. Supabase media remains private. An already-issued member media link stays usable until its five-minute expiry. The app revalidates membership when navigating, on focus and every 30 seconds; server mutations recheck access regardless of what is visible onscreen.

Run server tests with `npm test`; run the client build with `npm run build`. Roll back at the code level if needed. Removing the hash intentionally restores previous shared owner-login behavior, so it is not a safe member-access toggle after distributing the old owner code.
