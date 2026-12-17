// Route: /about   (port of frontend/src/pages/AboutUs.js)
// Fully static: built once at `next build`.
export const metadata = {
  title: "About Us",
  description: "1001 Nuggets is a quotation site with over 20,000 hand-picked quotes, organised by author, topic and collection. Learn about us, how to contact us, and our privacy policy.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <main className="container pt-3 mainBody">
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
          {/* TODO (owner): this text predates AdSense. AdSense requires a privacy policy that
              discloses third-party (Google) cookies and ad personalisation. Update before applying. */}
          <p>
            1001 Nuggets is owned and operated by Graffitian Publishing LLC. We at Graffitian Publishing respect your
            privacy; for that reason, we do not collect <i>any</i> information from you, and do not require an account
            or any personal data to access any of our resources.
          </p>
          <p>Our pages use data-caching techniques to improve performance and user experience.</p>
        </div>
      </div>
    </main>
  );
}
