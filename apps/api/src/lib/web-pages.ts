import fastifyStatic from "@fastify/static";
import type { FastifyInstance } from "fastify";

/**
 * The headers Caddy gives every page of the public instance
 * (`deploy/Caddyfile.snippet`, `ink_headers`): the same here, where the API
 * serves the pages itself (`deploy-files.test.ts` fails when they differ).
 */
export const WEB_PAGE_HEADERS: Readonly<Record<string, string>> = {
  "Content-Security-Policy":
    "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; media-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
  "Strict-Transport-Security": "max-age=31536000",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "X-Frame-Options": "DENY",
  "Permissions-Policy":
    "accelerometer=(), autoplay=(), bluetooth=(), browsing-topics=(), camera=(), display-capture=(), encrypted-media=(), fullscreen=(self), geolocation=(), gyroscope=(), hid=(), idle-detection=(), magnetometer=(), microphone=(), midi=(), payment=(), picture-in-picture=(), publickey-credentials-get=(), screen-wake-lock=(), serial=(), usb=(), xr-spatial-tracking=()",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Resource-Policy": "same-origin",
};

/**
 * The built web (`apps/web/dist`) served by the API, for a self-hosted
 * instance with no Caddy in front (`WEB_DIST`, issue #573). As Caddy does: a
 * page is asked again at every visit, an asset is named by its hash and kept.
 */
export async function registerWebPages(app: FastifyInstance, root: string): Promise<void> {
  await app.register(fastifyStatic, {
    root,
    setHeaders: (reply, path) => {
      reply.headers({
        ...WEB_PAGE_HEADERS,
        "Cache-Control": path.includes("/assets/") ? "public, max-age=31536000, immutable" : "no-cache",
      });
    },
  });
}
