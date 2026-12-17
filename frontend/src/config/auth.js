// Auth0 settings for the admin panel, from frontend/.env (see .env.example).
// When they are missing, the admin panel falls back to the admin key (local development).
const env = import.meta.env

export const AUTH0 = {
  domain: env.VITE_AUTH0_DOMAIN?.trim() ?? '',
  clientId: env.VITE_AUTH0_CLIENT_ID?.trim() ?? '',
  audience: env.VITE_AUTH0_AUDIENCE?.trim() ?? '',
}

export const AUTH0_ENABLED = Boolean(AUTH0.domain && AUTH0.clientId && AUTH0.audience)

// Where Auth0 sends the browser back after login and logout (must be listed in the Auth0 app).
export const ADMIN_URL = `${window.location.origin}/admin`
