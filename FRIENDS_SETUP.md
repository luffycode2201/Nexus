# Usernames and friends

This feature is active in the Nexus Supabase project. It uses the existing email/password login and does not require optional email verification.

- My account → Choose your username: save a unique, case-insensitive handle using 3–20 letters, digits or underscores, beginning with a letter. This public username is separate from the display name chosen at signup.
- My account → Find friends, or Community → Find friends: search by username, send a request, and manage incoming/sent requests and accepted friends.
- Only the recipient can accept or decline; the sender can cancel a pending request. Either friend can remove the friendship. Duplicate/crossed requests do not silently accept a friendship.
- Community names/pictures and friends-list usernames open a player's profile. Profiles show public identity and published posts, with request controls and a Message link for accepted friends. Messages are also available from My account, Friends, and Community; see `CHAT_SETUP.md`.
- Search returns up to 12 matches without emails. Connection lists use cursor pagination, 20 items per page. Requests and friend lists are private to their participants.
- Sending is limited to 20 requests per hour, with up to 50 pending requests in a recipient's inbox. A declined invitation has a 24-hour retry cooldown; cancelling/removing has a one-minute retry cooldown.

Production migrations are recorded in `supabase/migrations/20261215215514_player_usernames_and_friendships.sql` and `20261215215604_friends_search_alias_fix.sql`. Their version numbers come from the actual Supabase migration history. `supabase/friends-setup.sql` is a consolidated first-install reference; do not rerun it on an existing database.

Both tables have RLS. Direct writes are revoked; the API authenticates Supabase sessions and calls guarded functions that derive the acting user from `auth.uid()`. Privileged functions stay in the private schema; public wrappers use SECURITY INVOKER. No service-role key is sent to browsers. Usernames do not grant admin permissions.

Checks: `node --test tests/social.test.cjs tests/bundles.test.cjs`. `research/verify-friends.sql` also validates real database uniqueness, request transitions, RLS isolation, recipient-only decisions, and cooldowns using existing accounts inside an explicitly rolled-back transaction. It does not create accounts or retain test friendships/usernames.
