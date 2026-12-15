# MySQL database setup (Hostinger Cloud)

This application uses **MySQL** via Prisma. PostgreSQL and Docker are not required.

1. In Hostinger hPanel, create a MySQL database and database user, and grant the user access to that database.
2. Check whether the database is reachable from the deployed Node.js backend. Hostinger's database host, allowed connections, and Node.js deployment options depend on the hosting plan. Use the exact credentials and hostname from hPanel.
3. On the **backend server only**, create a real .env (never commit it) containing DATABASE_URL=mysql://USER:PASSWORD@HOST:3306/DBNAME. URL-encode special characters in usernames/passwords, or use the provider's recommended connection string. The SMTP password and initial admin password also belong in server-side .env, not in source code or an admin settings page.
4. Run npm install, npm run db:generate and npm run db:push after pointing DATABASE_URL to a prepared, empty database. Production schema changes should use reviewed Prisma migrations after initial setup. **Never run db push on an existing production database without a backup and checking changes.**
5. Start the backend and frontend only after verifying the Hostinger plan can run the required persistent Node/Express server; otherwise deploy the backend separately on an authorized Node.js host and use Hostinger MySQL only if remote database connections are supported.
6. Set WEB_ORIGIN, API_INTERNAL_URL, NEXT_PUBLIC_API_URL, APP_URL and SMTP values to the actual deployment hosts.

The previous docker-compose.yml in repository is **obsolete** (PostgreSQL) and should not be used. The new MySQL schema is intended for a new database. Migrating live existing PostgreSQL data would require a separate data migration; no live data has been migrated.
