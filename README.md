# Huluchereta (WampServer)

Plain HTML/CSS/JavaScript frontend + PHP 8 / MySQL (or MariaDB) API, set up to run on **WampServer** (Windows).

## 1. Install (5 minutes)

1. Install WampServer 3.x and start it. The tray icon must be **green** (if orange/red, a service or port is not running; see Troubleshooting).
2. Copy the **whole project folder** to `C:\wamp64\www\huluchereta` so that this file exists: `C:\wamp64\www\huluchereta\index.html` and the API is in `C:\wamp64\www\huluchereta\api`.
3. Turn on URL rewriting: tray icon > **Apache > Apache modules > rewrite_module** (tick it). WAMP restarts Apache.
4. Create the database: open `http://localhost/phpmyadmin` (user `root`, empty password) > **Import** > choose `database/huluchereta.sql` > **Go**. It creates the empty `huluchereta` database with all tables (re-importing erases everything).
5. Edit `api/config.php`: set the database `port` (MySQL = 3306, MariaDB = 3307 on WAMP; look at phpMyAdmin's server info or the WAMP menu) and a long random `jwt_secret`.
6. Open `http://localhost/huluchereta/wamp-check.php`. Every line should say **OK**. Delete that file before going live.
7. Open `http://localhost/huluchereta/` for the site, and `http://localhost/huluchereta/api/` should show `{"name":"Huluchereta API","status":"ok"}`.

Always open the site through `http://localhost/huluchereta/`, not by double-clicking `index.html` (the API needs the web server).

First login: open `setup-admin.php` once to create **your own Super Admin** (then delete that file). Log in as that Super Admin, create Editor accounts on the Super Admin page, and let contractors and clients register themselves. There is no demo data.

Email codes (registration, password reset): while `mail.mode` is `log` the code is shown on screen ("Development mode") and written to `api/storage/mail.log`.

### Troubleshooting (WAMP)

- **Icon orange/red**: another program uses port 80 (Skype, IIS, another web server) or 3306. Stop it, or change the port in WAMP > Tools.
- **`Endpoint not found` / 404 on every `/api/...` call**: `rewrite_module` is off (step 3), or `AllowOverride` is `None` for `www`. In `C:\wamp64\bin\apache\apache2.x.x\conf\httpd.conf` the `www` directory should have `AllowOverride All`.
- **`Connection refused` / `Unknown database`**: wrong `port` in `config.php`, or the SQL was not imported.
- **Login works but the next call says 401**: Apache dropped the `Authorization` header; the `.htaccess` already fixes this, so check that `.htaccess` files are being read (previous point).
- **Uploads fail**: WAMP icon > PHP > PHP settings: raise `upload_max_filesize` to 6M and `post_max_size` to 16M in `php.ini`, restart.
- **Any folder name works** (for example `www\Web\huluchereta`): `js/api.js` finds the `api` folder next to `index.html` by itself.

## 2. (Optional, ignore if you use this folder as is) React / Vite frontend instead of the plain-JS one

`vite.config.js`:

```js
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: "http://localhost",
        changeOrigin: true,
        rewrite: (p) => "/huluchereta" + p,   // /api/x  ->  /huluchereta/api/x
      },
    },
  },
});
```

Copy `src-api.js` to `src/api.js` and `import { api } from "./api"`. Your existing `EMAIL_VERIFY_ENDPOINT = "/api/send-verification-code"` now works as is.

## 3. Emails

`config.php → mail.mode`:
- `log` (default): no email is sent; the code is written to `api/storage/mail.log` **and** returned as `devCode` in the response while `debug` is true.
- `smtp`: fill the `smtp` block (Gmail needs an App Password). `mail`: PHP `mail()` (WAMP has no mail server by default, so use `smtp`).

Set `debug => false` before going live.

## 4. Endpoints

| Method | Path | Who | Purpose |
|---|---|---|---|
| POST | `/send-verification-code` | public | `{email, purpose: "registration"\|"password-reset", fullName}` |
| POST | `/verify-code` | public | `{email, code}` → `{verificationToken}` (registration step 5) |
| POST | `/register/contractor`, `/register/client` | public | multipart: `data` (JSON) + `documents[key]` files |
| POST | `/applications/resubmit` | public | after "Changes Requested": email, password + corrected files |
| POST | `/auth/login` `/auth/refresh` `/auth/logout` | public | tokens |
| POST | `/auth/password-reset` | public | `{email, code, newPassword}` |
| GET/PUT | `/auth/me`, `/auth/password` | user | |
| GET | `/tenders?category=a,b&maxBudget=&deadlineBefore=&mine=1` | user | contractors also get `eligibility` per tender |
| POST/PUT/DELETE | `/tenders`, `/tenders/:ref`, `/tenders/:ref/publish` | client | draft = same row, `publish:true` to open |
| POST | `/tenders/:ref/invitations` | client | restricted bidding |
| POST | `/tenders/:ref/bids` | contractor | `{amountETB, duration}` |
| GET | `/bids/mine`, POST `/bids/:ref/withdraw` | contractor | |
| GET | `/tenders/:ref/bids` | client/editor | amounts hidden until the deadline |
| POST | `/bids/:ref/shortlist`, `/tenders/:ref/award` | client | award only after the deadline, once |
| GET/PUT | `/contractor/me` | contractor | address + phone only |
| GET | `/contractors/:ref`, `/contractors`, `/client/me` | user | |
| GET/POST | `/notifications`, `/notifications/:id/read`, `/notifications/read-all` | user | |
| GET/PUT | `/settings/notifications` | user | |
| GET | `/documents/:id` | owner/editor | private file download |
| GET/POST | `/editor/applications`, `/:ref`, `/:ref/decision` | editor | approve needs expiry dates |
| GET/POST | `/admin/users`, `/admin/users/:id/status`, `/admin/audit-logs` | superadmin | |

Daily reminders (optional): schedule `C:\wamp64\www\huluchereta\api\cron\run_reminders.bat` in Windows Task Scheduler (daily). It finds the newest PHP inside `C:\wamp64\bin\php` by itself; edit `WAMP_DIR` in the file if WAMP is installed elsewhere.

## 5. Changes needed in the React file

These are required because the security rules moved to the server:

1. **Email codes are created by the server.** Remove `generateSixDigitCode`, the `sentVerificationCode` comparisons (registration step 5 and password reset) and the "use code XXXXXX" fallback message. In step 5 call `api.verifyCode(email, code)` and keep the returned `verificationToken`.
2. **Keep the `File` objects**, not just `file.name`, in `contractorReg.documents` / `clientReg.documents`; pass them to `api.register(role, state, files, token)` on Submit.
3. **Login** → `api.login()` instead of `registeredUsers`; **forgot password** → `api.sendCode(email, "password-reset")` then `api.resetPassword(email, code, newPassword)`.
4. **Data** (`projects`, `bids`, `notifications`, contractor profile, editor applications) → load with the `api.*` calls instead of `SEED_*`. Bid, publish, award, mark-read and settings buttons call the matching `api.*` function.
5. **Editor Console** now requires logging in with an Editor account. Approving a contractor needs the licence/CoC expiry dates (add two date inputs and send them as `expiry`).
6. Settings "Password change" must also send the current password.

## 6. Rules enforced on the server

Phone `+251` + 9 digits; strong password; TIN 10 digits and unique; files PDF/JPG/PNG ≤ 5 MB (real type checked); codes expire in 10 min, 5 attempts, single use; login locks for 15 min after 5 failures; sealed bids; one bid per contractor; bids only on open tenders before the deadline; eligibility (category, grade — 1 is highest, expired documents, invitation); award once; no self-review by editors; every approval, rejection, award and suspension is written to `audit_logs`.

Not tested here: the sandbox has no MySQL, so the code was syntax-checked and its logic unit-tested, but the SQL queries have not run against your database. If any request returns an error, set `debug` to true and send me the `debug` text.
