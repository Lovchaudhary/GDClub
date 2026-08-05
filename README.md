# GSAC — Google Student Ambassador Club Website

MERN-stack club website with a royal "Digital Atelier" design system (parchment · midnight navy · liquid gold) and React Bits animations.

## Project structure

```
gsac/
├── backend/    Express + Mongoose API (JWT auth)
└── frontend/   React 19 + Vite 7 + React Bits
```

## 1. Database (MongoDB Atlas)

1. Create a free cluster at https://www.mongodb.com/cloud/atlas
2. **Database Access** → add a database user with a password
3. **Network Access** → add your IP address (or `0.0.0.0/0` for development)
4. **Connect → Drivers** → copy the connection string
5. Open `backend/.env` and replace the `MONGODB_URI` placeholder, keeping the `/gsac` database name:

```
MONGODB_URI=mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/gsac?retryWrites=true&w=majority
```

## 2. Backend

```bash
cd backend
npm install
npm run seed   # fills the DB with demo users, events, projects, posts
npm run dev    # http://localhost:5000  (health: /api/health)
```

Seeded logins:

| Role   | College ID | Password       |
|--------|------------|----------------|
| Admin  | ADMIN001   | admin@gsac2025 |
| Member | CS2025001  | member123      |

The server **never crashes** if the DB is unreachable — it retries in the background and APIs return `503` with a hint until the connection succeeds. Check `GET /api/health` to see the live DB state.

## 3. Frontend

```bash
cd frontend
npm install
npm run dev    # http://localhost:5173
```

`frontend/.env` → `VITE_API_URL` points at the backend (default `http://localhost:5000/api`).

## Notable fixes in this revision

- **Scroll-stack jank fixed**: `ScrollStack` no longer creates its own Lenis smooth-scroll on the window (which fought native scrolling). It now uses native `position: sticky` pinning + rAF-throttled transforms, scoped to its own container, fully responsive.
- **Build fixed**: type-only import in `AuthContext`, Vite pinned to stable v7 (+ matching `@vitejs/plugin-react` v5), invalid `shadcn/tailwind.css` import removed, fonts moved to `index.html`.
- **Global smooth-scroll conflict removed** (`scroll-behavior: smooth` no longer set globally).
- **Backend hardened**: background retry DB connection, `503` guard while disconnected, central error handler (clean `400` for bad ObjectIds), CORS origin from env, richer seed data (users + testimonials, events, projects + discussions, knowledge-hub posts).
- **Design system**: royal-cream tokens in `frontend/src/index.css` (`:root` CSS variables) — change the theme in one place.

## Security / dependencies

Both `npm audit` runs report **0 vulnerabilities**. Key changes:

- Removed `shadcn` from frontend **dependencies** — it is a CLI, not a runtime library, and it pulled in `hono`, `msw`, `express-rate-limit`, `ts-morph` and most of the reported advisories. To add shadcn components, run it on demand instead: `npx shadcn@latest add <component>`.
- Removed dependencies no longer imported anywhere: `lenis` (ScrollStack no longer uses it), `tw-animate-css`, `@fontsource-variable/geist` (fonts now load in `index.html`).
- `react-router-dom` → `^6.30.4` (patches the open-redirect advisory; no API changes).
- `postcss` → `^8.5.10`.
- Transitive-only advisories pinned via `overrides` in `package.json`: `brace-expansion`, `picomatch`, `js-yaml`, `yaml`, `@babel/core`.
- Backend `multer` → `^2.0.0` (1.x is end-of-life).

If `npm install` warns about blocked install scripts for `esbuild`, approve it — Vite needs it:

```bash
npm install-scripts approve esbuild
```
