# Dynamic products and approvals
Products authored through the authenticated /api/admin/products endpoints are stored in PostgreSQL.
The public /api/products endpoint returns published products only; the Next.js product listing uses this endpoint when available.
The initial fallback catalogue is illustrative only, used while the API is not reachable or no published products exist. Remove this fallback before production launch if an empty catalogue must remain empty.
Product image URLs must be provided by the client or uploaded to controlled storage. Admin image uploads and verified industrial photography remain to be implemented.
Update API_INTERNAL_URL to the internal API base URL in server hosting; keep NEXT_PUBLIC_API_URL pointing at the browser-reachable API.
