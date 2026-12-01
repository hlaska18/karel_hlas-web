/** @type {import('next').NextConfig} */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

const nextConfig = {
  reactStrictMode: true,
  // Banka čte public/materialy při sestavení (getBankItems), a Next proto
  // přibaloval celou složku (~75 MB, 399 souborů) do serverové funkce
  // homepage i /en – v každém nasazení znovu. Vercel pak hlásil 75 %
  // bezplatného limitu Function Storage (29. 9. 2026). Stránky jsou
  // předgenerované a soubory se stahují jako statické z CDN, funkce je
  // nepotřebuje.
  outputFileTracingExcludes: {
    "/": ["public/materialy/**/*"],
    "/en": ["public/materialy/**/*"],
    "/*": ["public/materialy/**/*"],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Certifikáty z O mně: odkaz funguje dál, ale do vyhledávačů nepatří
      // (Seznam je 1. 12. 2026 ukazoval s názvem „68a9396ef063“). Hlavička,
      // ne robots.txt – zákaz procházení by noindex robotům zatajil.
      { source: "/certs/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
    ];
  },
  // Síť se 3. 11. 2026 přestěhovala ze simulátoru Windows do vlastní dílny.
  // Starý odkaz může být v zadáních, proto vede dál. Dočasné přesměrování:
  // prohlížeč si ho nezapamatuje, kdyby se adresa ještě měnila.
  async redirects() {
    return [
      {
        source: "/windows",
        has: [{ type: "query", key: "scenar", value: "sit" }],
        destination: "/sitova-dilna",
        permanent: false,
      },
      // Krátká adresa NETLABu (od 7. 11. 2026). Hlavní zůstává /sitova-dilna, je v zadáních.
      { source: "/netlab", destination: "/sitova-dilna", permanent: false },
      // Krátká adresa DBLABu (od 12. 11. 2026). Hlavní zůstává /sql, je v zadáních a plánech hodin.
      { source: "/dblab", destination: "/sql", permanent: false },
    ];
  },
};

export default nextConfig;
