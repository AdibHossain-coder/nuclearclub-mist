# MNEC Web — MIST Nuclear Engineering Club

React 19 + Vite 7 + Tailwind CSS 4 + Supabase, deployed on Vercel.
Motto: *Nuclear for Peace*. Contact: mnec@mist.ac.bd

## What is in the site

| Area | Pages |
|---|---|
| Public | Home, News (+ detail), Articles (+ detail with reactions and discussion), Panel, Alumni, Activities, Resources (catalogue), Gallery, About |
| Accounts | Register (offline membership number), Login, Forgot / Reset password |
| Members | Dashboard, article editor (Markdown + equations, cover image, draft autosave), members-only resource files |
| Admin (`/admin`) | Overview, article moderation, membership numbers (single, bulk, CSV, range), members, and create / edit / delete for news, activities, panel, alumni, resources (with file uploads) and gallery (with bulk upload) |

## Folder structure

```
mnec-web/
├─ index.html  package.json  package-lock.json  vite.config.js  eslint.config.js
├─ vercel.json                  # SPA rewrite so /news, /admin … survive a refresh
├─ .env.example
├─ supabase/
│  ├─ schema.sql                # tables, triggers, RLS, storage buckets + policies
│  └─ seed.sql                  # panel roles + activities documented in the club brief
├─ public/favicon.svg
└─ src/
   ├─ main.jsx  App.jsx  index.css          # router, lazy routes, Tailwind @theme tokens
   ├─ lib/        supabase, storage (uploads + signed URLs), format, club (brief content), memberships, cn
   ├─ context/    AuthContext (session, profile, role, signup / login / reset)
   ├─ hooks/      useQuery, useModalBehavior
   ├─ routes/     MemberRoute, AdminRoute
   ├─ components/
   │  ├─ layout/  Navbar, Footer, Layout, Logo, ScrollToTop
   │  ├─ ui/      Button, Badge, Input (+ Select, Field …), Modal, Lightbox, Markdown, FilterChips,
   │  │           QueryBoundary, Avatar, CoverFallback, Reveal, Skeleton, Spinner …
   │  ├─ home/  news/  activities/  panel/  gallery/  resources/
   │  ├─ articles/ ArticleCard, ReactionBar, Discussion, MarkdownEditor, MyArticles, StatusBadge
   │  ├─ auth/    AuthCard, Turnstile (CAPTCHA)
   │  └─ admin/   AdminLayout, CrudPage (config-driven list + form), ImageUploader,
   │              ResourceFilesEditor, GalleryBulkUpload, Table, AdminPage
   └─ pages/      public pages, dashboard/, admin/
```

## Setup

Requires Node 20.19+ (Vite 7). Equations in articles: `$E=mc^2$` inline, or `$$` on their own lines for a block.

### 1. Create the Supabase project
1. Create a project at supabase.com.
2. SQL Editor → paste `supabase/schema.sql` → **Run**.
3. SQL Editor → paste `supabase/seed.sql` → **Run**.
4. Check Storage: three buckets exist — `site-media` (public), `article-covers` (public), `resource-files` (private).

### 2. Configure Supabase Auth (Authentication → …)
| Setting | Value |
|---|---|
| Sign In / Providers → Email | Enabled, **Confirm email = ON** |
| Other providers | Disabled (the signup trigger rejects anyone without a valid membership number) |
| Password minimum length | 8 or more |
| URL Configuration → Site URL | your Vercel URL (use `http://localhost:5173` while developing) |
| URL Configuration → Redirect URLs | the Vercel URL and `http://localhost:5173/**` (covers the `/login` and `/reset-password` links in emails) |
| Attack Protection → CAPTCHA | **Turn on Cloudflare Turnstile.** Paste its *secret* key in Supabase and put the *site* key in `VITE_TURNSTILE_SITE_KEY`. The Register page checks membership numbers before signup, so CAPTCHA stops people guessing numbers in bulk. |

### 3. Create the first admin
Nobody can promote themselves, so the first admin signs up with a special single-use number:
1. Pick a long random secret, for example `MNEC-ADMIN-` plus 20 random characters.
2. SQL Editor:
   ```sql
   insert into public.valid_memberships (membership_number, assigned_role, note)
   values ('MNEC-ADMIN-YOUR-SECRET', 'admin', 'first admin');
   ```
3. Register on the site with that number. You are now an admin and the number is claimed.
4. From then on, issue member numbers in **/admin → Membership numbers**.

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
- [ ] Any `TEST` membership numbers from development are deleted (**Membership numbers → Remove**)
- [ ] First admin created with a secret number; the number is now claimed
- [ ] Email confirmation ON, other providers OFF, CAPTCHA ON with the site key set in Vercel
- [ ] Site URL and Redirect URLs match the production domain (test the confirmation and reset emails)
- [ ] Register one real member and check: the number shows as claimed, the profile appears under Members
- [ ] As that member: open a resource file, submit an article, react and comment
- [ ] As admin: approve the article and confirm it appears on `/articles`
- [ ] Panel roles filled in (**Admin → Panel**); placeholder roles you do not use are deleted
- [ ] Upload the real photos, news and activities; confirm the Home page looks right with real content
- [ ] `npm audit` reports 0 vulnerabilities; re-run before every deploy
- [ ] Supabase free plan: uploads are capped at 50 MB per file, and the project pauses after a week of inactivity. Upgrade or keep it warm for a public launch.

## How the access rules work

| Who | Can do |
|---|---|
| Visitor (no login) | Read published news, activities, panel, alumni, gallery, the resource **catalogue**, **approved** articles, and their comments and reaction counts |
| Member | Everything above, plus open resource files (short-lived signed URLs), submit and edit own unapproved articles, react, comment, ask queries, reply |
| Admin | Full CRUD on all content, moderation, membership numbers, member records |

- **Membership check:** a trigger on `auth.users` validates the number inside the signup transaction. An unknown or already-claimed number makes the signup fail, and a valid one creates the profile and sets `is_claimed = true`. The role always comes from `valid_memberships.assigned_role`, never from anything the browser sends.
- **Resource files:** the public `resources` table holds only the catalogue. File paths and links sit in `resource_files`, which RLS limits to members, and the files live in a private bucket.
- **Articles:** an insert is always forced to `pending`. Authors can edit only while an article is pending or rejected, and any edit re-submits it. Approved articles are locked, and only admins can approve, reject or delete them.
- **Suspended accounts:** an admin can set a member's access to *Suspended* (role `public`) to remove member privileges without deleting the account.

## Known limits (by design)
- If someone registers with a number that isn't theirs, an admin can **Release** it (Membership numbers). This also deletes that account and its content.
- Reaction rows are publicly readable for approved articles, exposing only the user's UUID and reaction type, with no name or email.
- Names on articles and comments are copied when posted, so a later name correction by an admin does not rewrite old posts.
- Equations use KaTeX 0.19 (pinned with an `overrides` entry in `package.json`, because `rehype-katex` still lists 0.16).
- Several tool majors have newer releases (Vite 8, ESLint 10, framer-motion 15 …). The versions in `package-lock.json` are the tested set; upgrade them deliberately, one at a time.
