// Route: /about   (port of frontend/src/pages/AboutUs.js)
// Fully static: built once at `next build`.
import Link from "next/link";
export const metadata = {
  title: "About Us",
  description: "1001 Nuggets is a quotation site with over 20,000 hand-picked quotes, organised by author, topic and collection. Learn about us and how to contact us.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <main className="container py-3 mainBody">
      <div className="card">
        <div className="card-body">
          <h1 id="about-us">About Us</h1>
          <p>
            1001 Nuggets is a quotation site owned by Graffitian Publishing LLC, with over 20,000 quotes, hand-picked
            for their wisdom, inspiration, profundity, or all-around quality. Our database is organized into topics,
            collections, and other subdivisions to help you find exactly what you&apos;re looking for and provide a
            rich and intuitive browsing experience for quote enthusiasts.
          </p>
          <p>Thank you for visiting our website. We wish you luck in finding anything you&apos;re looking for here.</p>
          <hr />
          <h2 id="contact" className="h1">Contact Us</h2>
          <p>
            You can contact us at <a className="link-theme" href="mailto:peters@graffitian.com">peters@graffitian.com</a>,
            or by visiting <a className="link-theme" href="https://www.graffitian.com" target="_blank" rel="noopener">our website</a>.
          </p>
          <hr />
          <h2 id="privacy-policy" className="h1">Privacy Policy</h2>
          <p>
            1001 Nuggets is owned and operated by Graffitian Publishing LLC. We respect your privacy: you don&apos;t
            need an account to use the site, and we never ask for any personal details. We show ads from Google,
            which uses cookies. Read our <Link className="link-theme" href="/privacy">full Privacy Policy</Link> for
            details and for how to turn off personalized ads.
          </p>
        </div>
      </div>
    </main>
  );
}
