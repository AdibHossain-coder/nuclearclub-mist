# MNEC Web — MIST Nuclear Engineering Club

React 19 + Vite 7 + Tailwind CSS 4 + Supabase, deployed on Vercel.
Motto: *Nuclear for Peace*. Contact: mnec@mist.ac.bd

## What is in the site

| Area | Pages |
|---|---|
| Public | Home, News (+ detail), Articles (+ detail with reactions and discussion), Panel, Alumni, Activities, Resources (catalogue), Gallery, About |
| Accounts | Apply for membership (name, student ID, department, batch, photo, email, password), Login, Forgot / Reset password |
| Members | Dashboard, **My profile** (photo and about text change freely; name / student ID / department / batch changes go to an admin for approval), article editor (Markdown + equations, cover image, draft autosave), members-only resource files |
| Admin (`/admin`) | Overview, **membership requests**, **edit requests**, article moderation, members, **admins** (only the super admin can add or remove), and create / edit / delete for news, activities, panel, alumni, resources (with file uploads) and gallery (with bulk upload) |

## How membership works

1. A student opens the **Register** page and enters name, student ID, department, batch, photo, email and password, then confirms their email.
2. The application appears in **/admin → Membership requests**. Admins see the details and photo, never the password. The account **cannot log in** yet.
3. An admin checks the details and photo, then **approves** or **rejects** the request. Only after approval can the person log in with their email and password.
4. Approved members change their **photo and about text** freely on **My profile**. If they change their **name, student ID, department or batch**, an **edit request** goes to **/admin → Edit requests** and only takes effect when an admin approves it.
5. Admins edit their own details directly (there is nobody above them to approve). Admins have the same profile page as members.

Admins do not have membership numbers either. The first admin, the **super admin**, is created inside Supabase (see step 3 below). The super admin adds other admins from **/admin → Admins**, and cannot be edited, demoted, suspended or deleted by anyone through the website.

## Folder structure

```
mnec-web/
├─ index.html  package.json  package-lock.json  vite.config.js  eslint.config.js
├─ vercel.json                  # SPA rewrite so /news, /admin … survive a refresh
├─ .env.example
├─ supabase/
│  ├─ reset.sql                 # wipes everything for a fresh start (read the warning inside)
│  ├─ schema.sql                # tables, triggers, RLS, RPCs, storage buckets + policies
│  └─ seed.sql                  # panel roles + activities documented in the club brief
├─ public/favicon.svg
└─ src/
   ├─ main.jsx  App.jsx  index.css          # router, lazy routes, Tailwind @theme tokens
   ├─ lib/        supabase, storage (uploads, signed URLs, member photos), image (photo resize), format, club, cn
   ├─ context/    AuthContext (session, profile, approval status, apply / login / reset)
   ├─ hooks/      useQuery, useModalBehavior, usePhotoUrl
   ├─ routes/     MemberRoute, AdminRoute
   ├─ components/
   │  ├─ layout/  Navbar, Footer, Layout, Logo, ScrollToTop
   │  ├─ ui/      Button, Badge, Input (+ Select, Field …), Modal, Lightbox, Markdown, FilterChips,
   │  │           QueryBoundary, Avatar, MemberAvatar, CoverFallback, Reveal, Skeleton, Spinner …
   │  ├─ home/  news/  activities/  panel/  gallery/  resources/
   │  ├─ articles/ ArticleCard, ReactionBar, Discussion, MarkdownEditor, MyArticles, StatusBadge
   │  ├─ auth/    AuthCard, Turnstile (CAPTCHA)
   │  └─ admin/   AdminLayout, MemberDirectory (list + review dialog), CrudPage, ImageUploader,
   │              ResourceFilesEditor, GalleryBulkUpload, Table, AdminPage
   └─ pages/      public pages, dashboard/ (Dashboard, Profile, ArticleEditor),
                  admin/ (AdminHome, MembershipRequests, EditRequests, Members, Admins,
                          ModerationQueue, Manage* content screens)
```

## Setup

Requires Node 20.19+ (Vite 7). Equations in articles: `$E=mc^2$` inline, or `$$` on their own lines for a block.

### 1. Create the Supabase project
1. Create a project at supabase.com.
2. **Starting over on an existing project?** Run `supabase/reset.sql` first. It deletes ALL site data and ALL login accounts (your old admin and old membership numbers included). Then empty the Storage buckets by hand (SQL cannot delete stored files).
3. SQL Editor → paste `supabase/schema.sql` → **Run**.
4. SQL Editor → paste `supabase/seed.sql` → **Run**.
5. Check Storage: four buckets exist — `site-media` (public), `article-covers` (public), `resource-files` (private), `member-photos` (private).

### 2. Configure Supabase Auth (Authentication → …)
| Setting | Value |
|---|---|
| Sign In / Providers → Email | Enabled, **Confirm email = ON** |
| Other providers | Disabled |
| Password minimum length | 8 or more |
| URL Configuration → Site URL | your Vercel URL (use `http://localhost:5173` while developing) |
| URL Configuration → Redirect URLs | `https://<your-vercel-url>/**` and `http://localhost:5173/**` (the wildcard covers the `/email-confirmed` and `/reset-password` links in emails; without it Supabase sends people to the home page instead) |
| Attack Protection → CAPTCHA | **Turn on Cloudflare Turnstile.** Paste its *secret* key in Supabase and put the *site* key in `VITE_TURNSTILE_SITE_KEY`. Anyone can submit an application, so CAPTCHA keeps bots from flooding your request list. |

### 3. Create the super admin
1. Supabase → **Authentication → Users → Add user → Create new user**. Enter your email and a password and tick **Auto Confirm User**.
2. SQL Editor — fill in your own details and run:
   ```sql
   update public.profiles
      set full_name = 'Your Name', student_id = 'YOUR-ID', department = 'Your department', batch = 'Your batch',
          role = 'admin', status = 'approved', is_super_admin = true
    where email = 'you@example.com';
   ```
3. Log in on the website with that email and password. Open **/admin → Admins** to add other admins.

### 4. Run locally
```bash
cp .env.example .env.local      # fill in the URL and anon key
npm install
npm run dev
```
Checks: `npm run lint` and `npm run build`.

### 5. Deploy to Vercel
1. Push the repo to GitHub and import it in Vercel (framework preset: Vite).
2. Add `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_SITE_URL` (and `VITE_TURNSTILE_SITE_KEY`) under Environment Variables.
3. Deploy. `vercel.json` rewrites every path to `index.html`, so refreshing `/articles/…` works.
4. Add the Vercel URL to Supabase's Site URL and Redirect URLs (step 2), then redeploy if you changed variables.

## Go-live checklist
- [ ] `schema.sql` and `seed.sql` ran without errors on the production project
- [ ] Super admin created in Supabase and can log in; **Admins** shows them as *Super admin*
- [ ] Email confirmation ON, other providers OFF, CAPTCHA ON with the site key set in Vercel
- [ ] Site URL and Redirect URLs match the production domain (test the confirmation and reset emails)
- [ ] Apply as a test student: the request appears under **Membership requests**, login is refused until you approve it, and works afterwards
- [ ] As that member: change the about text (instant) and the department (becomes an edit request you must approve)
- [ ] As that member: open a resource file, submit an article, react and comment
- [ ] As admin: approve the article and confirm it appears on `/articles`
- [ ] Add a second admin from **Admins**; confirm they cannot add admins and cannot touch the super admin
- [ ] Test accounts from development are deleted (**Members** / **Membership requests** → Delete)
- [ ] Panel roles filled in (**Admin → Panel**); placeholder roles you do not use are deleted
- [ ] Upload the real photos, news and activities; confirm the Home page looks right with real content
- [ ] `npm audit` reports 0 vulnerabilities; re-run before every deploy
- [ ] Upgrading from the membership-number version? Run `reset.sql`, then `schema.sql` (the data model changed, so there is no in-place upgrade)
- [ ] Supabase free plan: uploads are capped at 50 MB per file, and the project pauses after a week of inactivity. Upgrade or keep it warm for a public launch.

## How the access rules work

| Who | Can do |
|---|---|
| Visitor, or an account not yet approved | Read published news, activities, panel, alumni, gallery, the resource **catalogue**, **approved** articles, and their comments and reaction counts. Pending / rejected / suspended accounts cannot log in |
| Approved member | Everything above, plus open resource files (short-lived signed URLs), submit and edit own unapproved articles, react, comment, ask queries, reply; edit their about text and photo; request changes to name / student ID / department / batch |
| Admin | Full CRUD on all content; approve, reject, suspend and delete members; approve or decline edit requests; moderate articles; edit their own details directly |
| Super admin | Everything an admin can, plus add and remove admins. Cannot be modified, demoted or deleted by anyone else through the app |

- **Approval:** every account is created as *pending* by a database trigger, and the site signs out anyone who is not approved. Rejected and suspended accounts are also banned in Supabase Auth (approving lifts the ban). Pending applicants are deliberately *not* banned: Supabase Auth refuses to confirm the email of a banned user, so the confirmation link would fail. The site also signs out anyone who is not approved, and every privilege (resources, articles, comments, reactions) requires an approved account, so a pending person has no access even if they somehow held a session.
- **Who can change what on a profile:** members only their about text and photo; name, student ID, department and batch only through an admin-approved request; only admins change status; only the super admin changes admin access; the super-admin flag can only be set directly in the database. These rules are enforced by a database trigger, not only by the screens.
- **Photos:** applicants upload one resized image into a private bucket before they have an account. They can never list or read files; only admins and the photo's owner can view it (signed, short-lived links).
- **Resource files:** the public `resources` table holds only the catalogue. File paths and links sit in `resource_files`, which RLS limits to approved members, and the files live in a private bucket.
- **Articles:** an insert is always forced to `pending`. Authors can edit only while an article is pending or rejected, and any edit re-submits it. Approved articles are locked, and only admins can approve, reject or delete them.

## Known limits (by design)
- Applications can be submitted by anyone, so a bot could create pending requests or upload small photos into the private `member-photos/requests/` folder. CAPTCHA reduces this; admins can delete junk requests and clear leftover files from Storage.
- A member's login email cannot be changed from the site (change it in Supabase).
- Deleting a member (Admin → Members) permanently deletes their account, articles, comments and reactions.
- Reaction rows are publicly readable for approved articles, exposing only the user's UUID and reaction type, with no name or email.
- Names on articles and comments are copied when posted, so a later name change does not rewrite old posts.
- Equations use KaTeX 0.19 (pinned with an `overrides` entry in `package.json`, because `rehype-katex` still lists 0.16).
- Several tool majors have newer releases (Vite 8, ESLint 10, framer-motion 15 …). The versions in `package-lock.json` are the tested set; upgrade them deliberately, one at a time.
