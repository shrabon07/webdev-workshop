# Shrabon's WebDev Work-Shop

A full-stack, bilingual (English / বাংলা) digital-service e-commerce platform for Bangladesh.
Sell custom websites, SaaS builds and portfolio pages — with live chat, order tracking and
request-based identity verification.

**Frontend:** React + Vite + Tailwind ( "Ethereal Glass" UI ) — author: **Shrabon**
**Backend:** Laravel 10 + Sanctum + MySQL — designed for **InfinityFree** shared hosting.

---

## Repository layout

```
webdev workshop/
├── public/            # InfinityFree document root (webroot)
│   ├── index.php      # Laravel entry (points at ../laravel_core)
│   ├── .htaccess      # static passthrough + SPA fallback + API routing
│   ├── index.html     # built React SPA (from `npm run build`)
│   └── assets/        # hashed JS/CSS bundles (gitignored locally, built in prod)
├── laravel_core/      # Laravel 10 application core (NOT the webroot)
├── frontend/          # React + Vite source; build output goes to ../public
└── README.md
```

> **Why this layout?** InfinityFree requires the document root to sit at the top of the
> repository and to contain `index.php` + `.htaccess`. Laravel's own `public/` would otherwise
> sit too deep. So `public/` here is a real Laravel-hosted webroot whose `index.php`
> bootstraps `laravel_core/` (pointing `useStoragePath()` / `useDatabasePath()` at the core).
> The React build is written directly into `public/` so the SPA and API share one origin.

---

## Local development (XAMPP)

Requirements: PHP 8.1+ (CLI), Composer, Node 18/20+, MySQL.

### 1. Backend

```bash
cd laravel_core

# Environment
cp .env.example .env   # then fill DB_* and mail settings

# Dependencies (this project targets Laravel 10, EOL — audit warnings are bypassed)
php "composer.phar" install --no-security-blocking

# App key + DB
php artisan key:generate
php artisan migrate:fresh --seed   # creates all tables + admin + 3 services

# Serve the API (CORS already allows http://localhost:5173)
php artisan serve --port=8000
```

**Note:** `composer.json` includes `"audit": {"block-insecure": false}` because Laravel 10 is
end-of-life (audit warnings are expected). Keep PHP ≥ 8.1.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev        # Vite dev server on :5173, proxies /api and /sanctum to :8000
```

Open `http://localhost:5173`.

### 3. Seeded login / admin

| Role  | Email            | Password |
|-------|------------------|----------|
| Admin | `admin@shrabon.dev` | `password` |

---

## Production deployment (InfinityFree)

### 1. Build the SPA into the public webroot

```bash
cd frontend
npm run build       # writes hashed bundles into ../public/assets and ../public/index.html
```

On InfinityFree there is **no build step** — you must push the *built* `public/` contents
(commit `index.html` + `assets/`). Locally the root `.gitignore` ignores `public/assets/`
only as convenience; on a release branch commit them, or build directly on the server from a
repo clone.

### 2. Upload the repo to your hosting account

- Use the InfinityFree **File Manager** (upload a `.zip` of this repo and extract) or FTP.
- The `public/` folder must be the **document root** (`htdocs` on InfinityFree maps to your
  subdomain root). If your hosting requires the app under a subfolder, point the document
  root / redirect at the `public/` directory via the control panel.

### 3. Create the MySQL database

- In the InfinityFree control panel create a database (e.g. `if0_XXXX_webdev_workshop`).
- Copy `laravel_core/.env` from `.env.example` and set:
  - `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`
  - `APP_URL=https://your-subdomain.infinityfreeapp.com`
  - `APP_KEY` (run `php artisan key:generate --show` locally and paste the value)
  - `SANCTUM_STATEFUL_DOMAINS` / `FRONTEND_URL` to your subdomain
  - Set mail (e.g. Gmail SMTP) if you want OTP emails; otherwise OTPs are shown to the client.

### 4. Run migrations & seed (once)

Use the **Cron Jobs** panel *or* run temporarily via a script; with no server access, run
migrations before uploading final code by pointing Laravel at the live DB from your local
machine or a one-off `artisan` call. After setup, disable the temporary route/script.

```bash
php artisan migrate --force
php artisan db:seed --force
```

### 5. `.htaccess` routing (already committed)

`public/.htaccess` handles:
- **Static files** → served directly (`assets/`, `favicon.svg`, etc.).
- **API / Sanctum / storage / telescope** → rewritten to `index.php`.
- **SPA fallback** → any other path serves `index.html` (React Router).
- **Sensitive / dotfiles** → 404.

### 6. Go live

- Visit `https://your-subdomain.infinityfreeapp.com/admin` and log in with the seeded admin.
- Orders, live chat and verification use **AJAX polling** (no WebSockets) and **synchronous**
  processing (no queues/cron beyond the optional migration step) to stay compatible with
  InfinityFree's restrictions.

---

## Key configuration notes

| Concern             | How it's handled                                        |
|---------------------|---------------------------------------------------------|
| No WebSockets       | `ChatWindow` + dashboards poll via `usePolling` (AJAX)   |
| No cron / queues    | Email OTP is synchronous; WhatsApp OTP is "Manual Free"  |
| Auth                | Laravel Sanctum bearer tokens in `localStorage`          |
| Bilingual (EN/BN)   | `i18next` with `frontend/src/i18n/locales/{en,bn}.js`    |
| Verification badges | Red (unverified) → Grey (pending) → Green (verified); admin grants green |
| DB                  | `webdev_workshop` (migrations + seed)                    |

### Verification flow

- **Email OTP:** sent synchronously (Gmail SMTP) and checked against `otp_codes`.
- **WhatsApp OTP:** "Manual Free" — the code is returned to the client
  (`OtpService::deliver()` passes the code when manual) for the user to send to the shop
  WhatsApp; the admin then grants the green badge from **Admin → Verifications**.

---

## API surface (summary)

- `GET  /api/services`, `GET  /api/services/categories`, `GET /api/services/{id}`
- `POST /api/auth/register|login`, `GET|POST /api/auth/me`, `POST /api/auth/logout`
- `POST /api/auth/update-profile`
- `POST /api/verify/request-otp`, `verify-email-otp`, `submit-whatsapp-otp`
- `GET  /api/verify/pending`, `POST /api/verify/manual/{user}`
- Orders, chat and dashboard endpoints live under `auth:sanctum` (+ `admin` group where needed).

Run `php artisan route:list` inside `laravel_core/` for the complete list.

---

## Troubleshooting

- **"Array to string conversion" on migrate** → ensure `config/database.php` has
  `'migrations' => 'migrations'` (a string, not an array) for the installed Laravel 10.50.x.
- **`personal_access_tokens` already exists** → Sanctum ships its own migration; don't add a
  duplicate `create_personal_access_tokens` migration in the app.
- **Dev proxy 404** → confirm `php artisan serve --port=8000` is running; Vite proxies `/api`
  and `/sanctum` to it.
