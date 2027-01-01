// The site ships as static files on Cloudflare (next.config.mjs), so nothing
// that needs a server or database runs: inquiry/booking forms, owner sign-in,
// the dashboard, view counting. Their code is kept: route files are parked as
// `*.server.ts(x)`, which Next does not pick up as routes, and the public UI
// that leads to them is gated on this flag. Restoring them needs a server host.
export const OWNER_BACKEND: boolean = false;
