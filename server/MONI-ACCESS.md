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

### Chapter visibility

Admin → Users → select a member → **Chapter visibility** controls the three
cards on that member's Chapter Picker. All cards are visible by default for
existing and new users. Coming-soon cards stay non-enterable, regardless of
visibility. Hiding Birthday 2026 also prevents that member from opening its
routes or using its world APIs until it is restored. Per-world selections are
retained separately.

Deploy the server first or concurrently with the client. Server startup adds
the private `moni_app.member_accounts.chapters` column idempotently with the
legacy default of all chapters visible. No API grants or environment changes are
required. Verify Render is healthy before editing chapter settings; on an old
server the new client disables the chapter toggles but still permits world edits.
Do not roll the server back after assigning restricted chapter access unless
you also account for prior versions not enforcing the chapter restriction.
