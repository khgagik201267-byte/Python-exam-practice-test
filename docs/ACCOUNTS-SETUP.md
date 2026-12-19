# Turning on accounts (Supabase)

The site works without this. Accounts start working once `js/config.js` holds a Supabase project URL and key.
Allow about 20 minutes. Everything below is free.

## 1. Create the project

1. Sign in at <https://supabase.com> and click **New project**.
2. Name it `act-practise`, choose a strong database password (keep it somewhere safe),
   and pick the region closest to Armenia (**Central EU (Frankfurt)**).
3. Wait until the project is ready.

## 2. Create the tables and rules

1. In the project, open **SQL Editor** → **New query**.
2. Paste the whole file `supabase/schema.sql` from this repo and click **Run**. It should say "Success".
   You can run it again later: it only replaces what it owns.

## 3. Where sign-in may come back to

**Authentication → URL Configuration**

- **Site URL:** `https://act-exam-practise.vercel.app`
- **Redirect URLs:** add `https://act-exam-practise.vercel.app/` and, for testing on your laptop, `http://localhost:8000/`

## 4. Sign-in methods

**Authentication → Sign In / Providers**

- **Email:** on. Set **Minimum password length** to 8 (the site asks for 8).
- **Confirm email** (under **User Signups** on the same page): turn it **off**. Supabase's free email service sends only a few
  emails an hour, so a whole class signing up at once would get stuck at "Email not confirmed". The cost: addresses are
  not checked, so make someone a teacher or admin only after they told you their address in person (the admin panel says so too).
- **Google:**
  1. Open <https://console.cloud.google.com> → create a project → **APIs & Services → OAuth consent screen**.
     Choose **External**, app name "ACT Practise", add your email, then save.
  2. **APIs & Services → Credentials → Create credentials → OAuth client ID → Web application.**
     Under **Authorized redirect URIs**, add the callback URL that Supabase shows on its Google provider page.
     It looks like `https://<your-project>.supabase.co/auth/v1/callback`.
  3. Copy the **Client ID** and **Client secret** into Supabase's Google provider and switch it on.
  4. While the Google app is in "Testing", only the test users you add can sign in. Click **Publish app** to let everyone in.
  5. In `js/config.js`, set `google: true`. Until then the site hides the Google button, so nobody lands on an error page.

## 5. Connect the site

**Project Settings → API keys** (or **Data API**) shows:

- the **Project URL**, like `https://abcd1234.supabase.co`
- the **anon / publishable** key, a long text starting with `eyJ` or `sb_publishable_`

Send me those two values, or paste them into `js/config.js`:

```js
ACP.CLOUD = {
  url: 'https://abcd1234.supabase.co',
  key: 'eyJ... or sb_publishable_...',
  google: false   // true once Google sign-in is on (step 4)
};
```

That key is meant to be public. **Never** send or commit the `service_role` / secret key.

## 6. Make yourself the admin

1. On the site, click **Sign in** (top right) and create your account.
2. In Supabase → **SQL Editor**, run this with your own email:

   ```sql
   update public.profiles set role = 'admin' where email = 'you@example.com';
   ```

3. Reload the site. Your account page now has **Admin panel**.

## 7. Add teachers

**With a teacher code (recommended):**

1. In the **Admin panel → Teacher codes**, tick the groups the teacher teaches, choose how long the code is valid (1 to 30 days) and press **Make code**.
2. Copy the code (it looks like `TCH-XXXX-XXXX-XXXX`) and give it to the teacher in person. It is shown only once; the database keeps only its fingerprint.
3. The teacher creates an account (Google is best: the Admin panel then shows a **Google** badge, because Google has confirmed the address), opens **Account → Teacher code** and enters it.
4. The account becomes a teacher of those groups. The code cannot be used again. After 10 wrong tries in an hour, an account has to wait.

A code never makes anyone an admin. Open codes can be cancelled in the same list.

**By hand:** in the **Admin panel**, set the account's role to **Teacher** and tick the groups they teach.

Either way, the teacher's account page now has **Teacher panel**, which shows only the students of the ticked groups.
Every role change and every teacher-group change, with who made it and how, is listed under **Admin panel → Role history**.

## What is stored, and who sees it

| Data | Student | Teacher of the group | Admin |
|---|---|---|---|
| Name, email, group | own | yes | yes |
| Results of papers and quizzes | own | yes, including results the student deleted | yes |
| Saved progress (mistakes, cards, daily practice) | own | yes (the panel shows the daily practice) | yes |

The database enforces these rules (`supabase/schema.sql`, "row level security"), not the website.
A student can only change their own name and group; only the admin can change roles.
Without an account, nothing leaves the device, as before.
