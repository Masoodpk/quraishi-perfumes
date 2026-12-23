# Putting the shop online

Two services: **Supabase** keeps the perfumes, photos and the owner's login. **Vercel** runs the website.

## 1. Create the Supabase project

1. Open [supabase.com/dashboard](https://supabase.com/dashboard) and click **New project**.
2. Name it `quraishi-perfumes`, let Supabase generate a database password and save it somewhere safe. The website does not need this password.
3. Region: **South Asia (Mumbai)**. Click **Create new project** and wait until it is ready.

## 2. Create the tables

1. In the left menu open **SQL Editor** and start a new query.
2. Copy everything in [`supabase/setup.sql`](../supabase/setup.sql), paste it and click **Run**. If Supabase warns about "destructive operations", that is because the script replaces its own security rules; it does not delete any data.
3. It should end with "Success". This creates the tables, the security rules, the photo storage and the starter text.

## 3. Create the owner's login

1. Open **Authentication > Users > Add user > Create new user**.
2. Enter the owner's email and a strong password, keep **Auto Confirm User** ticked, and create it.
3. Go back to **SQL Editor**, put the same email in this line and run it:

   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'OWNER@EXAMPLE.COM';
   ```

   It should say one row was added. No rows means the email is different from the one in step 2.
4. Open **Authentication > Sign In / Providers** and turn off **Allow new users to sign up**. Nobody else needs an account. (A stranger's account could not change the shop anyway.)

## 4. Run it on this Mac

1. Copy `.env.example` to a new file called `.env.local`.
2. In Supabase click **Connect** at the top (or **Project Settings > API Keys**) and copy two values into `.env.local`:
   - the project URL, like `https://abcdefgh.supabase.co`
   - the **publishable** key, which starts with `sb_publishable_`

   Never use the secret or `service_role` key. This project does not need it.
3. Start the site, then open http://localhost:3200 and http://localhost:3200/admin

   ```bash
   npm install
   ```
   ```bash
   npm run dev
   ```

### Demo perfumes (optional)

To show the design before the real perfumes are ready, this adds 12 placeholder perfumes. It asks for the owner's email and password.

```bash
npm run demo
```

Remove them before launch:

```bash
npm run demo:remove
```

## 5. Put it on Vercel

1. Push this project to GitHub.
2. Open [vercel.com/new](https://vercel.com/new) and import the `quraishi-perfumes` repository. Vercel sees that it is Next.js; leave the build settings alone.
3. Under **Environment Variables** add the same two names and values as in `.env.local`:
   `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
4. Click **Deploy**. You get a link like `quraishi-perfumes.vercel.app` to send to the client.

From then on, every push to GitHub updates the site.

**Your own domain:** in Vercel open **Settings > Domains** and add it. Then add the environment variable `NEXT_PUBLIC_SITE_URL` with the full address (for example `https://quraishiperfumes.com`) and redeploy, so WhatsApp messages and Google use that address.

## Before real customers use it

- [ ] The real WhatsApp number is in **Admin > Settings**, and a test order from another phone arrives.
- [ ] Demo perfumes are removed.
- [ ] Contact details, shipping, returns and privacy text are correct.
- [ ] **Vercel plan:** the free Hobby plan is for personal, non-commercial sites. A shop that sells needs Pro.
- [ ] **Supabase plan:** a free project is paused after about a week without activity, and has no automatic backups. Pro removes both limits. If a free project is paused, open the Supabase dashboard and click **Restore**.

The website code runs in Singapore (`regions` in `vercel.json`), next to the Supabase project. If you ever create the Supabase project in another region, change it to match, or the admin becomes slow.

Check current prices and limits at [vercel.com/pricing](https://vercel.com/pricing) and [supabase.com/pricing](https://supabase.com/pricing).

## If something is wrong

| What you see | What to do |
| --- | --- |
| "Supabase answered 404" | Step 2 was not run on this project. |
| "Supabase answered 401" | The key is wrong. Copy the publishable key again. |
| "This account is not the shop owner" | Run step 3.3 with the exact email. |
| The site has no perfumes and the admin says Supabase is not connected | The two values are missing. Add them, then restart `npm run dev` or redeploy on Vercel. |
| The owner forgot the password | In Supabase > SQL Editor run `update auth.users set encrypted_password = extensions.crypt('A-NEW-PASSWORD', extensions.gen_salt('bf')) where email = 'OWNER@EXAMPLE.COM';` Then sign in and change it under **Admin > Account**. |
