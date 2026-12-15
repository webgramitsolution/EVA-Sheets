# Hostinger Cloud deployment (two standalone applications)
This repository has independent Node.js package roots to avoid workspace-hoisting runtime errors.
- Frontend domain: evasheet.webgramitsolution.com
- Backend domain: api-evasheet.webgramitsolution.com
- Frontend root directory: apps/web, framework: Next.js, build script: build, Node 22.
- Backend root directory: apps/api, framework: Express, build script: build:cloud, Node 22, entry file dist/index.js.
- Next.js standalone output is generated in apps/web/.next/standalone.
- Backend MySQL is a dedicated database on Hostinger; use 127.0.0.1 as DB host on Hostinger Node runtimes.
- Backend runtime uses server-side DATABASE_URL, SESSION_SECRET, WEB_ORIGIN and SMTP secrets; never commit secrets. Bootstrap admin requires independent credentials supplied privately by owner.
- Frontend requires NEXT_PUBLIC_API_URL and API_INTERNAL_URL pointing to backend plus NEXT_PUBLIC_SITE_URL.
- This system remains a staging implementation until approved visuals, functionality, security and acceptance testing are complete.
