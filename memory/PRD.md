# TimDotCom OÜ — Motorsport Event Solutions Website

## Original Problem Statement
Create a modern, premium, business-oriented website for TimDotCom OÜ — an Estonian motorsport consulting and rally technology company. Single-page B2B marketing site that generates trust, explains services clearly, and converts rally organizers into leads. Dark premium motorsport design (red/white/black accents). English + Estonian language toggle.

## User Choices
- Lead submissions stored in MongoDB only
- Hero visual: abstract motorsport-themed graphic / animated canvas
- Include stats strip (placeholder numbers)
- English + Estonian language switcher (default = Estonian)
- Admin login + CMS to edit site texts and manage leads (username: `admin`, password: `AudiRS666!`)

## Architecture
- **Backend**: FastAPI + MongoDB. Collections: `leads`, `admins`, `site_content`, `login_attempts`.
  - Public: `GET /api/`, `POST /api/leads`, `GET /api/content`
  - Auth: `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`
  - Protected (Bearer JWT): `GET/DELETE /api/leads(/{id})`, `PUT /api/content`, `DELETE /api/content/{lang}`
  - JWT HS256, 7-day exp, brute-force limit (8 fails / 15 min per IP+username)
- **Frontend**: React 19 + react-router-dom v7 + Tailwind + shadcn/ui + sonner.
  - Routes: `/` (Landing), `/admin/login` (AdminLogin), `/admin` (ProtectedRoute → Admin)
  - Auth context stores token in `localStorage[tdc_token]`; axios interceptor adds Bearer header and auto-redirects to /admin/login on 401 inside /admin
  - i18n loads `/api/content` on mount, deep-merges with defaults from `i18n.js`
  - Admin content editor: generic JSON tree editor (`AdminFieldTree.jsx`) — pure-function recursion to avoid the visual-edits babel plugin infinite trace
- **Design**: Barlow Condensed / IBM Plex Sans / JetBrains Mono. Signal red `#E60000` on `#0A0A0A` surfaces. Sharp borders, animated canvas hero, ticker, pulse dot, telemetry rails.

## Implemented (2026-06-22)
### Landing page
- Sticky glass navigation with EN/ET switcher and mobile drawer
- Hero with animated canvas + ticker + side telemetry rails
- Stats strip (4 KPIs), Services bento (8 cards), RallyLynx product (8 features), Why Choose (6 cards), Process timeline (5 steps), About, Contact form, Footer
- SEO meta (title, description, og:* tags), Google Fonts preloaded

### Admin / CMS (iteration 2-3)
- `/admin/login` page with JWT auth
- `/admin` Control Room dashboard:
  - **Content tab**: per-language (ET/EN) JSON editor with collapsible sections. Edit any string in nav/hero/stats/services/rallylynx/why/process/about/contact/footer (including arrays of items and ticker words). Save/Reset all + per-section reset.
  - **Leads tab**: list, refresh, mailto link, delete.
- Single admin seeded from env (`ADMIN_USERNAME`/`ADMIN_PASSWORD`); password auto-syncs to bcrypt hash on backend startup.
- Brute-force protection.

### Tooling fixes
- Patched `craco.config.js` with webpack-dev-server v5 compatibility shim (translates `onAfterSetupMiddleware`/`https` v4 options).
- Resolved Admin.jsx compile blocker by extracting recursive tree renderer into `AdminFieldTree.jsx` using pure-function recursion (not self-referencing JSX component) — avoids the visual-edits babel plugin overflow.

## Tests
- 2026-06-22 iteration 1: backend 9/9, frontend full pass (landing only)
- 2026-06-22 iteration 2: backend 18/18; frontend blocked by compile error
- 2026-06-22 iteration 3: backend 18/18; frontend 100% — full admin flow end-to-end verified (login, protected redirect, content edit + landing reflection, reset, leads tab + delete, logout)

## User Personas
1. **Rally organizer** (small regional club)
2. **Federation/championship organizer**
3. **Motorsport sponsor / partner**
4. **Site owner** (admin — content editor + leads viewer)

## Core Requirements (static)
- English + Estonian (default ET)
- Dark premium motorsport aesthetic, red accent
- Mobile responsive, SEO-friendly
- Footer with company name and `info@timdotcom.ee`
- Nav: Home, Services, RallyLynx, Process, About, Contact
- Admin can edit any text and view leads

## Backlog
### P1
- Email notification on new lead (Resend / SendGrid)
- Replace placeholder stats + RallyLynx mock with real numbers/screenshots
- Add CSV export of leads
- Schema.org Organization JSON-LD + sitemap.xml + privacy policy
- Per-section save (instead of saving entire language doc each time)

### P2
- Case studies / events showcase with logos
- Blog / news section for SEO
- Cookie consent
- Sitemap.xml + robots.txt
- Scroll-triggered reveals
- Lead-magnet downloadable PDF
- Replace deprecated `on_event` with FastAPI lifespan; add TTL index on `login_attempts.ts`

## Files of Interest
- `/app/backend/server.py` — API, auth, CMS, lead, content endpoints
- `/app/backend/.env` — `JWT_SECRET`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`
- `/app/frontend/src/pages/Landing.jsx` — public landing UI
- `/app/frontend/src/pages/AdminLogin.jsx` — login page
- `/app/frontend/src/pages/Admin.jsx` — admin dashboard (content + leads)
- `/app/frontend/src/pages/AdminFieldTree.jsx` — recursive JSON content editor (pure-function recursion)
- `/app/frontend/src/auth.js` — AuthProvider, ProtectedRoute, useAuth
- `/app/frontend/src/api.js` — axios instance with Bearer interceptor
- `/app/frontend/src/i18n.js` — defaults + content fetch + deep merge
- `/app/frontend/src/App.js` — routes
- `/app/frontend/craco.config.js` — webpack-dev-server v5 shim
- `/app/memory/test_credentials.md` — admin login info
- `/app/design_guidelines.json` — design source of truth
