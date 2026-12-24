# Dryline cloud backups

Optional, manual backups for adult-managed accounts on the public site. Local saves and transfer codes remain available. No public scoreboard or automatic cross-device writes.

1. Use a dedicated Supabase project. Apply supabase/migrations/202612240001_dryline_backups.sql once. Enable the Data API for public.
2. Enable email sign-in, disable public signup and provision confirmed adult accounts. Use the Dryline account password. No email template changes are needed for login. Configure password recovery and email delivery before wider rollout.
3. Set url and key in src/49_zcloud.js to the HTTPS project URL and publishable key only. Never commit a service key. Leave blank to hide the feature.
4. Run node tools/cloud_test.cjs and bash tools/site.sh. Test the built site before merging. Use two real accounts and verify anonymous requests fail, B cannot list or delete A's backups or set owner, and duplicate slots fail. Verify ten slots, token expiry, incorrect password, offline failures and two-device restore.
5. Under Log in, select a local player and reopen the player screen. Enter an adult email and Dryline password, then Save now. Use Restore on the second device. If asked, repeat Restore to confirm replacement. Guest backups target the current profile. Named backups match by nickname. Device settings stay local. Delete removes a cloud copy only.
6. Sign out before handing the device to another player. Switching profiles or logging out clears cloud access on this device. A restore that switches profiles also signs you out. Reloading clears the in-memory token. Delete an adult account through Auth to cascade its backups. Review privacy, account management and email delivery before wider rollout.
