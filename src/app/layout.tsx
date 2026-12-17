import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://vysner.com"),
  title: { default: "VYSNER", template: "%s · VYSNER" },
  description: "VYSNER – die einfache Baustellen-App für Handwerk und Bau: Aufgaben, Mängel, Einsatzplanung, Berichte, Dokumente und Material.",
  icons: { icon: "/brand/vysner-icon.png", apple: "/brand/vysner-tile.png" },
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "https://vysner.com", siteName: "VYSNER", title: "VYSNER Baustelle – Die Baustelle im Griff", images: ["/landing/app-baustellen.jpg"] }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1c2127"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}
