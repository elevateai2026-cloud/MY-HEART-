# Moni admin and member access

The account system is opt-in. Use a single owner credential and issue every member a separate username and password. Never share the admin credential with a member.

## Enable on Render

1. Keep `MONI_BACKEND=supabase`, the existing Supabase configuration, and `JWT_SECRET`.
2. If only the owner has ever known the existing password, set `MONI_KEEP_EXISTING_ADMIN_PASSWORD=true` and leave `MONI_ADMIN_PASSWORD_HASH` unset. The backend uses the existing password hash and refuses startup if there is not exactly one active imported birthday with a valid hash. If that password has been shared, create a fresh admin credential instead: supply a fresh passphrase in the temporary local process variable `MONI_NEW_ADMIN_CODE`, run `npm run admin:hash` under `server`, and put only the resulting hash into `MONI_ADMIN_PASSWORD_HASH` on Render. Do not store credentials in Git or frontend variables.
3. Deploy. Startup creates the private member-account table. Old sessions are intentionally invalidated. Open **Admin sign-in** and enter the admin password, then open **Moni’s Birthday 2026**.
4. Open the gold **Users** star by Logout. Create each member with an individual username and password and turn on the permitted worlds. Members sign in with their own username and password. Resetting a password or suspending an account revokes its sessions. Permission changes take effect at the next server request.
5. Check a member with only Moments Planet can upload to an existing folder, cannot rename or delete, and cannot load the admin page or a disabled world's URL. Only the admin manages folders, edits Future Orbit, deletes files or manages member accounts. Keep the new setting when redeploying.

The seven gates are Gallery, Moments Planet, Parallel Universe, Birthday Quest, Future Orbit, Memory Timeline and Letter Vault. Browser-only pages are route gated; assets already bundled in the public site are not made private by adding permissions. Supabase media remains private. An already-issued member media link stays usable until its five-minute expiry. The app revalidates membership when navigating, on focus and every 30 seconds; server mutations recheck access regardless of what is visible onscreen.

Run server tests with `npm test`; run the client build with `npm run build`. Roll back at the code level if needed. Removing both role settings restores the previous owner-login behavior. Do not use rollback to recover a compromised owner credential.
