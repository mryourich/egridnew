/** @type {import('next').NextConfig} */
const APP = ["heute", "uebersicht", "openpoints", "kalender", "berichte", "dokumente", "material", "stammdaten"];

const nextConfig = {
  reactStrictMode: true,
  // addresses of earlier app versions lead into the construction-site app
  async redirects() {
    const old = ["/start", "/app", "/notizen", "/service/:path*", "/dashboard/:path*", "/projekte/:path*", "/teamgrid/:path*", "/zeiten/:path*", "/kunden/:path*", "/abrechnung/:path*", "/einstellungen/:path*", "/druck/:path*", "/fuhrpark/:path*"];
    return [
      ...old.map((source) => ({ source, destination: "/uebersicht", permanent: false })),
      { source: "/offene-punkte", destination: "/openpoints", permanent: false },
      // pages merged into others in the simple version
      { source: "/aufgaben", destination: "/heute", permanent: false },
      { source: "/mein-tag", destination: "/heute", permanent: false },
      { source: "/planner", destination: "/kalender", permanent: false },
      { source: "/planung/:path*", destination: "/kalender", permanent: false },
      { source: "/team", destination: "/stammdaten", permanent: false },
      { source: "/mitarbeiter", destination: "/stammdaten", permanent: false },
      { source: "/dateien/:path*", destination: "/dokumente", permanent: false },
      { source: "/maengel", destination: "/openpoints?ansicht=maengel", permanent: false }
    ];
  },
  // eGrid client links (/client/<id>/…) open the same modules
  async rewrites() {
    return APP.flatMap((m) => [
      { source: `/client/:clientId/${m}`, destination: `/${m}` },
      { source: `/client/:clientId/${m}/:path*`, destination: `/${m}/:path*` }
    ]);
  }
};

export default nextConfig;
