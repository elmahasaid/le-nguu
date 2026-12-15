import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true, // 👈 Ça règle le problème des images qui ne s'affichent pas sur Vercel
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },

  // Génération du journal PDF sur Vercel
  serverExternalPackages: ["@sparticuz/chromium", "playwright-core", "sharp"],
  outputFileTracingIncludes: {
    "/api/journal": [
      "./public/**/*",
      "./content/articles/**/*",
      "./app/football/**/*",
      "./journal/**/*",
      "./node_modules/@fontsource/**/*",
      "./node_modules/@sparticuz/chromium/bin/**/*",
    ],
  },
  outputFileTracingExcludes: {
    "/api/journal": ["./public/**/*.pdf", "./journal/sortie/**/*"],
  },

  // L'ancienne page /edition renvoie vers /journal
  async redirects() {
    return [{ source: "/edition", destination: "/journal", permanent: false }];
  },
};

export default nextConfig;