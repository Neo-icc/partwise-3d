# Partwise community backend

This is the API for the public GitHub Pages model library. Build with npm run build, check with node test/community.js on Node 24, and use npm run db:generate only after a schema change. The Worker uses a managed DB binding, a single allowed browser origin and the secret IP_PEPPER set in the hosting environment. Do not commit secrets.

The application stores a keyed HMAC of the normalized full network address, separate keyed vote identities, coarse location, totals and public suggestions. Only a shortened ID and aggregate counts are returned. Event IDs are used to deduplicate retries and are pruned on subsequent events. The client never submits addresses, click targets or user agent fingerprints. Public suggestions are intentionally visible to everyone. Duplicate votes are constrained in SQL and submissions are limited per IP. Votes, views and IP counts are approximate audience indicators, not identity or authentication.

Each IP can support each topic once. Submitting a suggestion also adds its first vote. The same primary key applies to suggestions, repeated votes and concurrent attempts. Votes cannot be withdrawn. Shared public IPs share that one vote.

For an approved domain move, configure the new production origin in both frontend and server before changing DNS. Do not use a wildcard for writes.
