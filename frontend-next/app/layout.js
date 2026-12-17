// The root layout wraps every page. It replaces frontend/public/index.html and
// the NavBar/Footer part of frontend/src/App.js.
import Script from "next/script";
import { Poppins, Frank_Ruhl_Libre } from "next/font/google";

import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";

import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import { SITE_URL } from "@/lib/site";

const poppins = Poppins({ weight: "200", subsets: ["latin"], variable: "--font-poppins" });
const frankRuhl = Frank_Ruhl_Libre({ weight: "500", subsets: ["latin"], variable: "--font-frank-ruhl" });

// Defaults for every page. Individual pages override these with generateMetadata().
export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "1001 Nuggets", template: "%s | 1001 Nuggets" },
  description: "Thousands of organized quotes and proverbs, all at the push of a button!",
  keywords: ["quotes", "nuggets", "1001", "1001nuggets", "authors", "topics"],
  icons: {
    icon: "/assets/images/N_IconGold.png",
    apple: "/assets/images/N_IconGold4.png",
  },
  manifest: "/manifest.json",
  openGraph: { type: "website", siteName: "1001 Nuggets", images: ["/assets/images/N_IconGold2.png"] },
  twitter: { card: "summary", site: "@1001_Nuggets" },
  other: { "google-adsense-account": "ca-pub-9171319044593691" },
};

export const viewport = { themeColor: "#000000" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${poppins.variable} ${frankRuhl.variable}`}>
      <body className="bg-nugget">
        <NavBar />
          <div className="site-content">{children}</div>
        <Footer />
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9171319044593691"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
