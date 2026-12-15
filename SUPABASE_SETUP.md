# Finish public email registration

The deployed app connects to Supabase correctly, but public signup requires both settings below. These are project settings; redeploying Nexus does not change them.

1. In [Authentication → URL Configuration](https://supabase.com/dashboard/project/chjrgwneiwifhoqbsioa/auth/url-configuration), set Site URL to `https://nexus-zeta-six-94.vercel.app` and save it. Add `https://nexus-zeta-six-94.vercel.app/api/auth/callback**` to Redirect URLs. For local testing, separately allow `http://localhost:4173/api/auth/callback**`.
2. In [Authentication → Emails → SMTP Settings](https://supabase.com/dashboard/project/chjrgwneiwifhoqbsioa/auth/smtp), connect your transactional email provider and a verified sender. Enter its SMTP host, port, username, password and sender details directly in Supabase. Never commit or share the SMTP password in chat. Keep email verification enabled.

Supabase's default sender only delivers to project team email addresses and has restrictive sending limits. It cannot support ordinary public email registration. See the [official SMTP documentation](https://supabase.com/docs/guides/auth/auth-smtp).

After saving both settings, a new user creates an account, receives a verification link, and opens it in the same browser that requested it. The callback creates the secure Nexus session. Existing unverified users can choose “Didn't receive a verification email?” on the sign-in screen to request a fresh link after email delivery is configured. Password-reset emails use the same sender and callback allowlist.

Do not manually mark arbitrary users verified to work around email delivery. The single admin account remains the exact verified identity configured in Nexus.
