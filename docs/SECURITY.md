# Secrets and deployment safety
Never add real or sample shared credentials to a tracked .env file. The password shared in chat must not be reused for production. Generate a new unique admin password privately.
The first super admin is provisioned only when ADMIN_BOOTSTRAP_EMAIL and ADMIN_BOOTSTRAP_PASSWORD are present and the users table is empty. Remove the bootstrap password after initial setup.
SMTP_PASS stays server-side. Configure only after confirming mailbox SMTP provider and authentication.
IndiaMART, Zoho, WhatsApp are disabled until officially authorized API credentials are available.
This repository is not production-audited and must not be deployed to a public domain without authorization checks, security review, monitoring, working backups and end-to-end tests.
