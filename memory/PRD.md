# TimDotCom OÜ — Motorsport Event Solutions Website

## Original Problem Statement
Create a modern, premium, business-oriented website for TimDotCom OÜ — an Estonian motorsport consulting and rally technology company. Single-page B2B marketing site that generates trust, explains services clearly, and converts rally organizers into leads. Dark premium motorsport design (red/white/black accents). English + Estonian language toggle.

## User Choices
- Lead submissions stored in MongoDB only (email integration deferred)
- Hero visual: abstract motorsport-themed graphic / animated canvas (no photo background)
- Include stats strip (placeholder numbers)
- English + Estonian language switcher (localStorage-persisted)

## Architecture
- **Backend**: FastAPI (`/app/backend/server.py`) — MongoDB `leads` collection. Endpoints: `GET /api/`, `POST /api/leads`, `GET /api/leads`. Lead model uses uuid + ISO datetime, validates with EmailStr.
- **Frontend**: React 19 + CRA + Tailwind + shadcn/ui. Single-page (`/app/frontend/src/pages/Landing.jsx`). i18n via custom context (`/app/frontend/src/i18n.js`). Toast via `sonner`. Icons via `lucide-react`. Custom CSS in `App.css` (telemetry lines, ticker, pulse-dot, grid backdrop, giant-brand). Hero uses canvas-based particle/telemetry animation.
- **Design**: Barlow Condensed (headings, uppercase), IBM Plex Sans (body), JetBrains Mono (labels/data). Signal red `#E60000` on `#0A0A0A`/`#111` surfaces. Sharp borders, no rounded corners.

## Implemented (2026-06-22)
- Sticky glass navigation with EN/ET switcher and mobile drawer
- Hero with animated canvas + ticker + side telemetry rails
- Stats strip (4 KPIs)
- Services bento grid (8 cards)
- RallyLynx product section (sticky left column + 8 feature cards, dashboard mock)
- Why-Choose section (6 cards)
- Process vertical timeline (5 steps, alternating layout)
- About section (image + 3 KPIs)
- Contact lead form (6 fields) wired to `POST /api/leads`
- Footer (links, contact, giant brand text)
- SEO meta (title, description, og:* tags), Google Fonts preloaded
- Patched craco.config.js to translate deprecated `webpack-dev-server` v4 options to v5 (compatibility shim — needed because installed webpack-dev-server is v5 while react-scripts 5 emits v4 options)

## Tests (2026-06-22)
- Backend: 9/9 passed — root, lead create/list, validation (missing fields, invalid email), persistence
- Frontend: full Playwright pass — nav scroll, i18n persistence, CTAs, all section cards/steps render, form submit + persistence, mobile menu

## User Personas
1. **Rally organizer** (small regional club) — needs reliable timing, registration and GPS for an upcoming event
2. **Federation/championship organizer** — needs end-to-end ops, safety planning, professional reporting
3. **Motorsport sponsor / partner** — visits to evaluate professionalism and trust

## Core Requirements (static)
- English + Estonian language
- Dark premium motorsport aesthetic, red accent
- Mobile responsive
- SEO-friendly headings + metadata
- Footer with company name "TimDotCom OÜ" and contact `info@timdotcom.ee`
- Nav: Home, Services, RallyLynx, Process, About, Contact

## Backlog
### P0 (none — core complete)

### P1 (suggested next)
- Admin lead inbox UI (auth-gated) to browse and export leads
- Email notifications on new lead (Resend / SendGrid) — gated by user choice
- Replace placeholder stats with real numbers when available
- Real RallyLynx product screenshots / video instead of stock image

### P2
- Case studies / events showcase section with logos
- Blog / news section for SEO long-tail
- Schema.org `Organization` JSON-LD
- Cookie consent + privacy policy page
- Sitemap.xml + robots.txt
- Animations: scroll-triggered reveal via IntersectionObserver
- Add a downloadable rally event "operations checklist" PDF as a lead magnet

## Files of Interest
- `/app/backend/server.py` — API + Lead model
- `/app/frontend/src/pages/Landing.jsx` — entire UI
- `/app/frontend/src/i18n.js` — EN/ET translations + context
- `/app/frontend/src/App.js`, `App.css`, `index.css` — shell + theme
- `/app/frontend/craco.config.js` — webpack-dev-server v5 compatibility shim
- `/app/frontend/public/index.html` — SEO meta + fonts
- `/app/design_guidelines.json` — design source of truth
