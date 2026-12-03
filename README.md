# Youth Skill Finder

A small, runnable full-stack demo for a youth skill development and internship finder. It has two separate portals:

- **Student portal:** account registration and sign-in, career profile, recommendations, course and internship catalog, and support requests.
- **Admin portal:** student directory, saved profile details, support inbox with status updates, and add/remove opportunity tools.

The app uses Node.js built-in modules plus `pg` for PostgreSQL hosting. Locally it uses `data/db.json`; when `DATABASE_URL` is set, it stores accounts, profiles, support requests, and opportunities in PostgreSQL. A new database is seeded with the demo opportunities.

## Requirements

- macOS 12 or later
- Node.js 18 or later (20 LTS recommended)
- Visual Studio Code

## Run in VS Code on macOS

1. Download and unzip `youth-skill-finder.zip` (or open this project folder).
2. In VS Code choose **File → Open Folder…** and select `youth-skill-finder`.
3. Open **Terminal → New Terminal**.
4. Check Node.js with `node --version`. If it is missing, install the current Node.js LTS from [nodejs.org](https://nodejs.org/).
5. Copy `.env.example` to `.env` in the project root. For local practice the example values work. Before sharing the project, replace `ADMIN_PASSWORD` and `SESSION_SECRET` with private random values; do not commit or share `.env`.
6. Start the server:

   ```sh
   npm start
   ```

7. Open [http://localhost:3000](http://localhost:3000) for the student portal or [http://localhost:3000/admin](http://localhost:3000/admin) for the admin portal.
8. Stop the server with **Control+C** in the terminal.

If port 3000 is in use, set `PORT=3001` in `.env`, restart, then visit `http://localhost:3001`.

## Local demo admin credentials

- Email: `admin@example.com`
- Password: `DemoAdmin!2026`

These credentials are for local testing only. Production startup refuses default credentials and requires a separately configured admin email, a password of at least 16 characters, and a session secret of at least 32 characters.

## Deploy on Render

1. Push this project to a GitHub repository. The local `.env` and `data/db.json` are excluded by `.gitignore`; do not force-add either file.
2. In Render, choose **New → Blueprint**, connect the repository, and let Render read `render.yaml`.
3. During setup, enter the admin email and a unique password of at least 16 characters when prompted. Render generates the session secret and provisions the PostgreSQL database.
4. The blueprint uses Render's free web-service and PostgreSQL plans in Singapore and configures a health check at `/healthz`. Free services can sleep when idle, and free PostgreSQL expires 30 days after creation; upgrade to paid plans if you need continuous availability and longer-term data storage.
5. After the deploy is healthy, open the public `onrender.com` URL Render provides. The student portal is at `/`; the admin portal is at `/admin`.

The database stores registered accounts, profiles, support requests, and opportunity changes, but free PostgreSQL expires after 30 days and has no backups. The app starts with sample opportunities; local accounts and profiles are not migrated or uploaded. Render plan availability and charges are determined by your Render account.

## Features and behavior

- Profile recommendations rank courses and internships using education, study area, interests, skills, location, preferred format, and goals against listing details.
- The student landing page includes a lightweight animated learning-path illustration that respects reduced-motion preferences.
- The catalog filters by course/internship and free/paid terms.
- Each listing shows provider, delivery mode, duration, price/stipend, and certificate information. Links are examples; verify current terms with providers.
- Admin sees all registered student account/profile details and support requests. Admin can mark issues resolved and add or remove listings.
- Local changes persist in `data/db.json`; hosted changes persist in PostgreSQL. To reset local sample data, stop the server and delete `data/db.json`; it is recreated on next start.

## Security and limitations

- Student passwords are stored as salted scrypt hashes; plaintext passwords are never written to the data file.
- Sessions are signed, stored in an HttpOnly cookie, and expire after 12 hours. SameSite=Lax reduces cross-site request risk.
- User inputs have length and format validation, output is escaped in the browser, opportunity URLs require HTTPS, and admin-only endpoints check the signed-in role.
- Public hosting can collect names, email addresses, education details, interests, skills, locations, and support messages. Do not collect real student or minor data until you have appropriate consent, privacy notices, access controls, retention procedures, abuse protections, and a security review. This demo does not include rate limiting, account recovery, email verification, or a full production security program.

## Project structure

```text
public/       Student and admin portal pages, styles, browser code
data/         Created on first run; local JSON data store
server.js     Node.js API and static file server
.env.example  Demo configuration template
render.yaml   Render web service and PostgreSQL Blueprint
```
