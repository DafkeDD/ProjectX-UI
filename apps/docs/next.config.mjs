import createNextIntlPlugin from "next-intl/plugin";

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@projectx/ui"],
  // Zelfstandige productiebuild voor eigen hosting: .next/standalone bevat een
  // server.js met alleen de node_modules die de site echt nodig heeft.
  // `npm run deploy:pack` zet daar static/ en public/ bij (zie README).
  output: "standalone",
  // De site gebruikt geen next/image; zonder beeldoptimalisatie hoeft sharp
  // (± 40 MB) niet mee in het pakket. TypeScript is alleen nodig tijdens de build.
  images: { unoptimized: true },
  outputFileTracingExcludes: {
    "*": ["**/node_modules/@img/**", "**/node_modules/sharp/**", "**/node_modules/typescript/**"],
  },
  outputFileTracingRoot: new URL("../../", import.meta.url).pathname,
  webpack: (config) => {
    // De plugin van next-intl laadt zijn codec met een dynamische import
    // (dist/esm/production/extractor/format). Webpack kan die niet statisch volgen
    // en herhaalt die melding bij elke compilatie. Het raakt de build niet, dus we
    // zetten alleen de infrastructuurlogging op "error". Fouten en waarschuwingen
    // uit je eigen code blijven gewoon zichtbaar.
    config.infrastructureLogging = { ...config.infrastructureLogging, level: "error" };
    return config;
  },
};

const withNextIntl = createNextIntlPlugin();

export default withNextIntl(nextConfig);
