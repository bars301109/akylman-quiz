
Akylman Quiz Bowl - Demo project (v2)
====================================

This archive contains an improved prototype for the Akylman Quiz Bowl tournament site.
Changes in v2:
- Passwords are hashed (bcrypt) and teams receive JWT on login.
- Backend now requires JWT for team sessions; admin endpoints require X-ADMIN-TOKEN.
- Improved frontend styles and animations.
- Larger sample CSV with 30 demo questions (backend/uploads/sample-questions-full.csv).
- i18n language files expanded (frontend/src/lang/ru.json and ky.json).
- Dockerfile and docker-compose included.

Quick start (without Docker):
1) Backend:
   cd backend
   npm install
   npm start

2) Frontend:
   open frontend/src/index.html in a browser (or serve it via static server)

Docker (recommended for testing):
   docker-compose up --build
   Backend will be available at http://localhost:5000

Where to place your files (deploy instructions):
- Logo (SVG/PNG): place into frontend/src/images/logo.svg (replace existing).
- Hero/background images: frontend/src/images/hero-bg.svg or add new files into frontend/src/images/ and update index.html paths.
- Rules PDF: put your PDF into frontend/src/pages/rules.pdf and update rules.html to link to it, or replace the rules.html content.
- CSV questions for import: put CSV into backend/uploads/ and import via admin panel or POST /api/import-csv.
- If you have translations, update frontend/src/lang/ru.json and frontend/src/lang/ky.json

Admin token / secrets:
- Admin token is set by ADMIN_TOKEN environment variable (default 'super-secret-token' in docker-compose).
- JWT secret is set by JWT_SECRET env var (default 'change-this-secret').

Security notes:
- This is a demo. For production:
  * Use HTTPS, a proper DB server, secure secret management.
  * Move admin token out of frontend code; use server-side admin UI behind auth.
  * Add input validation, rate-limiting, and audit logging.
