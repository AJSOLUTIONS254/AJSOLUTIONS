# AJ Solutions Website — Admin Dashboard Edition

This version includes a private CMS at `/admin/`. You can manage projects, portfolio entries, testimonials, FAQs and company contact details without editing website code.

## 1. Create the database and administrator login
1. Create a free project at https://supabase.com/.
2. In Supabase, open **SQL Editor** and run the full contents of `supabase-setup.sql`.
3. Open **Project Settings → API** (or API Keys). Copy the Project URL and the anon/public/publishable key.
4. Open `site-config.js` and replace:
   - `https://YOUR-PROJECT.supabase.co` with your Project URL.
   - `YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY` with your public anon/publishable key.
   Never put a `service_role` or secret key in this website.
5. In Supabase, open **Authentication → Users → Add user** and create the administrator email and password. Confirm the user if the dashboard offers that option.
6. Copy the new user's UUID.
7. In SQL Editor, run this statement after replacing the sample UUID:
   `insert into public.aj_admins (user_id) values ('PASTE-ADMIN-USER-UUID-HERE');`
   This is the admin allowlist. A user who signs up or logs in but is not on this list cannot change site content.
8. Open your deployed website at `/admin/` and sign in.

## 2. Host the website on Netlify
1. Extract this ZIP on your computer.
2. Create a GitHub repository and upload all files and folders from the extracted ZIP, keeping the folder structure.
3. Sign in at https://app.netlify.com/ and choose **Add new site → Import an existing project**.
4. Connect GitHub and select the repository. Build command can be left blank; publish directory is `.`.
5. Deploy. Netlify gives you a public website address. You can connect your own domain from **Domain management**.
6. Make sure `site-config.js` is committed with your Supabase URL and public key before deploying.

Alternative: Netlify Drop can publish a static folder quickly, but for future code changes GitHub-connected deployment is easier.

## 3. Update the website
- Open `your-domain.com/admin/`.
- Sign in.
- Use Projects, Portfolio, Testimonials, FAQs or Company & contacts.
- Add, edit or delete items and press Save.
- The public website reads the latest saved content from Supabase.

## Important notes
- Public project and portfolio image fields currently accept image URLs. Upload the image to a trusted image host and paste its public URL.
- This CMS is a content manager, not a full image-storage uploader.
- The contact links are generated from the WhatsApp number and email you enter in the admin dashboard.
- Use genuine reviews and publish client details only with permission.
- Keep your Supabase secret/service-role key private. Only the anon/publishable key belongs in `site-config.js`.
- Back up your Supabase content periodically.
- If the site shows sample/empty sections, check that `site-config.js` has the correct URL/key and that the SQL setup was completed.
