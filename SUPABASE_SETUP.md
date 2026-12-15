# Immediate signup and optional email verification

First signup and later logins use email and password without OTP or a verification link. Email verification is optional in My account. Forgot password always requires an email link; a normal session alone cannot reset a password. Signed-in password changes require the current password.

## Enable immediate signup

In [Authentication → Sign In / Providers → Email](https://supabase.com/dashboard/project/chjrgwneiwifhoqbsioa/auth/providers), leave Email enabled, turn **Confirm email OFF**, and save. This is a Supabase project setting; deploying Nexus cannot change it. The app reads this setting and omits the PKCE signup parameters that are incompatible with auto-confirm.

Existing unconfirmed accounts created before this switch may still require confirmation. Do not bulk-confirm unknown accounts or silently replace passwords. Use email confirmation/recovery once delivery is configured, or review a specific affected account through Supabase's supported administrative process.

## Enable optional verification and password-reset emails

These steps are not required for new immediate signups or ordinary logins:

1. In [Authentication → URL Configuration](https://supabase.com/dashboard/project/chjrgwneiwifhoqbsioa/auth/url-configuration), set Site URL to `https://nexus-zeta-six-94.vercel.app` and save it. Add `https://nexus-zeta-six-94.vercel.app/api/auth/callback**` to Redirect URLs. For local testing, separately allow `http://localhost:4173/api/auth/callback**`.
2. In [Authentication → Emails → SMTP Settings](https://supabase.com/dashboard/project/chjrgwneiwifhoqbsioa/auth/smtp), connect your email provider and verified sender. Enter SMTP credentials directly in Supabase, never in chat or the repository. Keep signup confirmation OFF so email delivery remains optional for registration.
3. Run [20261216_optional_email_verification.sql](supabase/migrations/20261216_optional_email_verification.sql) in the project's SQL editor. This adds a function that saves ownership only after recent Supabase-signed email-link proof, and pins database moderation to the existing sole admin UUID. It does not create users, mark existing users verified, or change signup settings.

Supabase's default sender only delivers to project team addresses and has restrictive limits. Public password-reset and verification emails require a configured provider. See the [official SMTP documentation](https://supabase.com/docs/guides/auth/auth-smtp).

Optional verification sends to the signed-in account's email, never a client-supplied recipient. Its PKCE callback requires the same account and browser. Missing email delivery or database setup produces an error without blocking normal account use. Password-reset links are also browser-bound, and fresh email proof is checked on the server before a reset.

Password-reset callbacks carry an explicit recovery intent and use a separate HttpOnly recovery cookie so optional verification cannot overwrite them. Successful recovery opens `/reset-password.html`, which contains only the new-password form and checks fresh email proof on the server. Expired, used, or wrong-browser links return to the reset-request form. Request the link on the website and open the newest email in that same browser; links sent by command-line delivery diagnostics cannot carry the user's browser verifier.

With auto-confirm enabled, Supabase populates `email_confirmed_at` without proof of mailbox ownership. The account page therefore uses a separate server-controlled app-metadata marker bound to the current email. Client-editable profile metadata cannot grant verification or admin access. The server pins admin access by both exact email and the existing UUID.
