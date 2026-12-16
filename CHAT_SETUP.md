# Private messages and community profiles

Open Messages from My account, Friends or Community. Accepted friends have a Message button. Conversations display text messages, earlier history, and a paginated inbox. The active conversation refreshes every five seconds; the inbox refreshes every fifteen seconds while this page is visible. Other pages do not load or run chat polling. Drafts stay in memory, and retries reuse a client message ID to prevent accidental duplicates.

Community post/comment names and pictures open `/player.html?id=…`. Signed-in players can view the player's display name, username, approved avatar and latest ten published community posts. Profiles do not include email addresses, game IDs, private posts, or messages. Both players need usernames before sending a friend request; the profile links to username setup when needed. Incoming requests can be accepted/declined from the profile, and accepted friends can open a conversation there.

Messages use the existing server-verified, HttpOnly Supabase session. The database derives the sender and requires an accepted friendship for every read/send, including direct REST reads protected by RLS. Direct table writes and anonymous access are revoked. Privileged functions live in the private schema with SECURITY INVOKER public wrappers. Retries are unique per sender/client ID. Sending is limited to 30 messages per minute, with 1–2000 characters per message. Messages are stored in Supabase; this is access-controlled private messaging, not end-to-end encryption.

Removing a friend prevents both users opening/sending in that conversation. Stored messages remain and become accessible again if the friendship is accepted again. Deleting an account cascades through its friendships/messages according to the database foreign keys.

Database setup is active and reviewed in `supabase/chat-profile-setup.sql`. Do not rerun table-creation SQL on an existing installation. The applied migration is `supabase/migrations/20261216181029_private_friend_chat_and_player_profiles.sql`, using its actual Supabase migration version. The project uses `nexus_chat_messages` and four new checked RPCs; existing login/admin settings are not changed.

Validation: `node --test tests/chat.test.cjs tests/bundles.test.cjs`; database checks in `research/verify-chat.sql` use existing accounts only inside a rolled-back transaction. No diagnostic messages are retained or visible to other database sessions.
# Private chat pictures

Apply `supabase/chat-pictures-setup.sql` after the existing chat/profile setup. It adds a private attachment table with no direct client grants and checked functions for sending and reading JPEGs. Pictures are stored atomically with messages, retries are idempotent, and only the two currently accepted friends can read them. History returns picture IDs rather than image bytes; private images use an authenticated, non-cached `/api/chat/image` response.

Users choose JPEG, PNG or WebP files up to 10 MB. The browser resizes to 1280 pixels and re-encodes as JPEG without source metadata; the server validates JPEG structure, dimensions and the 512 KB encoded image limit. Up to 100 pictures per sender per day are permitted, alongside the existing message rate limit. A picture can have an optional caption. Private chat pictures are separate from public community pictures and have no public URL.
