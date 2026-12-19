// Stops a hosted build when a setting is missing, so a site that cannot reach the API or log in
// is never published (the previous version stays online). Used by netlify.toml.
const REQUIRED = ['VITE_API_URL', 'VITE_AUTH0_DOMAIN', 'VITE_AUTH0_CLIENT_ID', 'VITE_AUTH0_AUDIENCE']

const missing = REQUIRED.filter((name) => !process.env[name]?.trim())
if (missing.length) {
  console.error(`Missing environment variables: ${missing.join(', ')}`)
  process.exit(1)
}
console.log('Environment variables are set.')
