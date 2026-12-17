import type { NextConfig } from "next";
import legacyProducts from "./src/data/legacy-products.json";

const nextConfig: NextConfig = {
  // The episode share-card generator reads these off disk; Vercel only ships them
  // into the function if told (public/ normally lives on the CDN, not in the bundle)
  outputFileTracingIncludes: {
    "/episodes/[slug]/opengraph-image": ["./src/fonts/**", "./public/brand/og-tpl-redacted.jpg", "./public/brand/og-tpl-postmortem.jpg"],
    "/cast/[slug]/opengraph-image": ["./src/fonts/**", "./public/brand/logo-nav-hd.png", "./public/cast/**"],
    "/partner/one-pager.pdf": ["./src/fonts/**", "./public/press/REDACTED-show-art.jpg"],
  },
  // Lets a production build run beside the dev server (NEXT_DIST_DIR=.next-build npx next build)
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "assets.pippa.io" },
      { protocol: "https", hostname: "files.cdn.printful.com" },
      { protocol: "https", hostname: "cdn.prod.website-files.com" },
      { protocol: "https", hostname: "i.ytimg.com" },
      { protocol: "https", hostname: "**.media.tumblr.com" },
      { protocol: "https", hostname: "**.public.blob.vercel-storage.com" },
    ],
  },
  poweredByHeader: false,
  // Server actions cap request bodies at 1 MB by default, which silently kills
  // any real-sized image upload before the handler runs.
  experimental: { serverActions: { bodySizeLimit: "12mb" }, staleTimes: { dynamic: 0 } },
  async headers() {
    return [
      // Preview/production hosts on vercel.app must never be indexed; only the real domain is.
      { source: "/:path*", has: [{ type: "host", value: "(.*)[.]vercel[.]app" }], headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      {
        // Baseline security headers. No CSP yet: Stripe embedded checkout, GA, Google Fonts,
        // Tumblr and Blob images make a correct one a project of its own; add report-only first.
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // Legacy Webflow URLs → new structure. Keep these forever; people share links.
      // Old product slugs map to the renamed Printful products; anything unknown lands on the store front.
      ...Object.entries(legacyProducts as Record<string, string>).map(([from, to]) => ({ source: `/product/${from}`, destination: `/store/${to}`, permanent: true })),
      { source: "/product/:slug", destination: "/store", permanent: false },
      { source: "/products", destination: "/store", permanent: true },
      // Postmortem lives on the Episodes page now (its own page duplicated the tab)
      { source: "/postmortem", destination: "/episodes?show=postmortem", permanent: true },
      { source: "/t7p", destination: "/episodes?show=t7p", permanent: true },
      // A Bluesky post went out linking postmortem-s1e25. Postmortem carries its own numbering,
      // so S1E25 there is the 25th Postmortem — Loose Ends — not main-show S1E25 (Prodigy Part 2).
      // Petra built the slug as if it were a main-show code. Aliased by hand: the two numbering
      // schemes collide, so a generic s{n}e{n} rule would send people to the wrong episode.
      { source: "/episodes/postmortem-s1e25", destination: "/episodes/postmortem-loose-ends", permanent: true },
      { source: "/utility-pages/privacy-policy", destination: "/privacy", permanent: true },
      { source: "/asset-guide", destination: "/assets", permanent: true },
      { source: "/team", destination: "/cast", permanent: true },
      // TEMPORARY: memberships live on Patreon until the Supporting Cast page
      // (staged at /join-preview, noindexed) launches. Remove this to go live.
      { source: "/join", destination: "https://patreon.com/theredactedunit", permanent: false },
      { source: "/discord", destination: "https://discord.gg/MKtCk4fBXt", permanent: false },
      { source: "/ks", destination: "https://www.kickstarter.com/projects/theredactedunit/redacted-a-procedural-horror-audio-drama", permanent: false },
      // Transcripts are served from tru.show, so anything under /transcripts goes there with the same path
      { source: "/transcripts/:path*", destination: "https://www.tru.show/transcripts/:path*", permanent: false },
      // URLs people guess; each lands where the thing actually lives
      { source: "/whats-on-mars", destination: "/episodes?show=mars", permanent: false },
      { source: "/contact", destination: "/press#contact", permanent: false },
      { source: "/newsletter", destination: "/#alerts", permanent: false },
      { source: "/rss", destination: "https://feeds.acast.com/public/shows/68dfd04b043c361f82e093c0", permanent: false },
      { source: "/feed.xml", destination: "https://feeds.acast.com/public/shows/68dfd04b043c361f82e093c0", permanent: false },
      { source: "/signal", destination: "https://www.signalaward.com/winners/details/hush-studios-redacted-700330/", permanent: false },
      { source: "/tipsy", destination: "https://tipsyaudio.com/?ref=REDACTED", permanent: false },
    ];
  },
};

export default nextConfig;
