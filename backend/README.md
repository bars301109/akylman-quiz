
Akylman Quiz Bowl - Backend (demo)
---------------------------------

Usage:
1. Install dependencies:
   cd backend
   npm install

2. Start server:
   npm start
   Server runs on port 5000 by default.

Important notes:
- This is a minimal demo implementation. For production you must:
  * Hash passwords (bcrypt)
  * Use proper authentication (JWT / sessions)
  * Enable HTTPS in hosting / reverse-proxy
  * Add input validation and rate-limiting
  * Configure SMTP for emails
- Admin authorization for endpoints expects header 'X-ADMIN-TOKEN' equal to ADMIN_TOKEN env var.
- The frontend static files are served from ../frontend/src directory.
