/* eslint-disable */
/**
 * Thin wrapper around the generated MSW worker (`mockServiceWorker.js`).
 *
 * The worker is registered with scope `/`, so it also controls `/storybook/*`, which is
 * served from the same origin. Storybook knows nothing about MSW, and the worker's
 * passthrough `fetch` fails on its navigations/redirects ("Failed to fetch",
 * "Failed to convert value to 'Response'").
 *
 * This listener is registered BEFORE the MSW one. For Storybook URLs it stops the event
 * from reaching the MSW listener and does not call `respondWith`, so the browser handles
 * the request natively.
 *
 * Do not edit `mockServiceWorker.js` instead: `msw init` (postinstall) overwrites it.
 * The base path is derived from the worker location so it stays correct under a sub-path base.
 */
const STORYBOOK_PATH = new URL('./storybook/', self.location.href).pathname
const STORYBOOK_ROOT = STORYBOOK_PATH.slice(0, -1)

self.addEventListener('fetch', event => {
  const { pathname } = new URL(event.request.url)

  if (pathname === STORYBOOK_ROOT || pathname.startsWith(STORYBOOK_PATH))
    event.stopImmediatePropagation()
})

importScripts('./mockServiceWorker.js')
