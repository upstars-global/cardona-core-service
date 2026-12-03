// https://nitro.unjs.io/config
export default defineNitroConfig({
  serveStatic: true,
  cloudflare: {
    pages: {
      routes: {
        // Nitro lists every static file in `_routes.json` one by one, but Cloudflare caps it at
        // 100 rules. The app's own assets plus the Storybook build exceed that, so the files that
        // did not fit (`/storybook/iframe`, `/storybook/sb-preview/*`, chunks) went to the Worker,
        // and the SPA fallback middleware answered them with the app's `index.html`.
        // A wildcard keeps all of Storybook static (and frees the rule budget for the app).
        exclude: ['/storybook/*'],
      },
    },
  },
})
