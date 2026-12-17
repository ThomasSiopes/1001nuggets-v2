// Route: /privacy
// Fully static: built once at `next build`.
//
// DRAFT. Written to cover Google AdSense's required disclosures
// (https://support.google.com/adsense/answer/1348695). Have it reviewed before
// relying on it, and update it whenever the site adds analytics, forms,
// accounts, a newsletter, or another ad network.
import Link from "next/link";

const UPDATED = "December 17, 2026";
const CONTACT = "peterj@graffitian.com";

export const metadata = {
  title: "Privacy Policy",
  description: "How 1001 Nuggets and our advertising partner Google handle information when you visit our site, including cookies and how to opt out of personalized ads.",
  alternates: { canonical: "/privacy" },
};

const ext = { className: "link-theme", target: "_blank", rel: "noopener" };

export default function PrivacyPage() {
  return (
    <main className="container py-3 mainBody">
      <div className="card">
        <nav className="card-header" aria-label="Breadcrumb">
          <Link className="link-theme" href="/">Home</Link> {">"} Privacy Policy
        </nav>
        <div className="card-body privacy-policy">
          <h1>Privacy Policy</h1>
          <p className="text-muted">Last updated: {UPDATED}</p>
          <p>
            1001 Nuggets (www.1001nuggets.com) is owned and operated by Graffitian Publishing LLC (&ldquo;we&rdquo;,
            &ldquo;us&rdquo;). This policy explains what information is collected when you visit our site, who collects
            it, and the choices you have.
          </p>

          <h2 className="h4 mt-4">In short</h2>
          <ul>
            <li>You don&apos;t need an account, and we never ask for your name, email address or any other personal details.</li>
            <li>We do not set cookies ourselves.</li>
            <li>We show ads from Google AdSense. Google and its partners use cookies to show ads, which may be based on your visits to this and other websites. You can turn off personalized ads (see below).</li>
            <li>Like every website, our servers keep standard technical logs to run and protect the site.</li>
          </ul>

          <h2 className="h4 mt-4">Information we collect</h2>
          <p>
            <strong>Information you give us.</strong> None, unless you choose to email us. If you do, we use your
            email address and message only to reply to you.
          </p>
          <p>
            <strong>Server logs.</strong> When your browser requests a page, our servers and our hosting provider
            automatically record standard technical details: your IP address, browser and device type, the page you
            asked for (including any words you searched for, since they are part of the page address), the page that
            linked you here, and the date and time. We use these logs only to operate the site, fix problems and
            protect it against abuse. We keep them only as long as needed for those purposes, and we do not sell them
            or use them to identify you.
          </p>
          <p>
            <strong>Caching.</strong> To make pages load quickly, our servers store copies of pages and quotes, and
            your browser stores copies of files such as images and styles. These copies contain no information about
            you.
          </p>

          <h2 id="advertising" className="h4 mt-4">Advertising and cookies</h2>
          <p>
            We use Google AdSense to show ads, which pays for the site. Cookies are small files a website stores in
            your browser. Our own pages do not set any, but Google&apos;s advertising code does:
          </p>
          <ul>
            <li>
              Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this
              website or other websites.
            </li>
            <li>
              Google&apos;s use of advertising cookies enables it and its partners to serve ads to you based on your
              visits to this site and/or other sites on the Internet.
            </li>
            <li>
              Google may also use cookies and similar technologies to measure how ads perform, limit how often you see
              the same ad, and detect fraud.
            </li>
          </ul>
          <p>
            You can learn more about{" "}
            <a {...ext} href="https://policies.google.com/technologies/partner-sites">how Google uses information from sites that use its services</a>{" "}
            and read <a {...ext} href="https://policies.google.com/privacy">Google&apos;s Privacy Policy</a>.
          </p>

          <h2 id="your-choices" className="h4 mt-4">Your choices</h2>
          <ul>
            <li>
              <strong>Turn off personalized ads from Google</strong> in{" "}
              <a {...ext} href="https://adssettings.google.com">Google Ads Settings</a>. You will still see ads, but
              they won&apos;t be based on your interests.
            </li>
            <li>
              <strong>Opt out of other vendors&apos; personalized ads</strong> at{" "}
              <a {...ext} href="https://www.aboutads.info/choices/">www.aboutads.info/choices</a> (United States) or{" "}
              <a {...ext} href="https://www.youronlinechoices.eu/">www.youronlinechoices.eu</a> (Europe).
            </li>
            <li>
              <strong>Block or delete cookies</strong> in your browser&apos;s settings. The site works fully without
              them.
            </li>
            <li>
              <strong>Visitors in the European Economic Area, the United Kingdom and Switzerland</strong> are asked
              for consent before personalized ads are shown, through a consent message provided by Google. You can
              change your choice at any time using the privacy settings link that message provides.
            </li>
            <li>
              <strong>Visitors in U.S. states with privacy laws</strong> (such as California) may have the right to
              opt out of the use of their information for targeted advertising. You can do so with the options above,
              or by turning on Global Privacy Control in your browser.
            </li>
          </ul>

          <h2 className="h4 mt-4">Links to other websites</h2>
          <p>
            Our pages link to other sites, such as Amazon for our books and Facebook, X, Instagram and Truth Social
            for following or sharing. Those links are plain links: nothing from those sites loads on our pages until
            you click. Once you leave our site, that site&apos;s own privacy policy applies.
          </p>

          <h2 className="h4 mt-4">Children</h2>
          <p>
            1001 Nuggets is a general-audience site and is not directed at children under 13. We do not knowingly
            collect personal information from children. If you believe a child has sent us personal information,
            contact us and we will delete it.
          </p>

          <h2 className="h4 mt-4">Your rights</h2>
          <p>
            Depending on where you live, you may have the right to ask what personal information we hold about you,
            and to have it corrected or deleted. Since we only hold the server logs and any emails you send us, email
            us with your request and we will respond within the time the law requires. For information held by
            Google, use the choices above or contact Google directly.
          </p>

          <h2 className="h4 mt-4">Changes to this policy</h2>
          <p>
            If we change how information is handled, we will update this page and the &ldquo;Last updated&rdquo; date
            above.
          </p>

          <h2 id="contact" className="h4 mt-4">Contact us</h2>
          <p className="mb-0">
            Graffitian Publishing LLC<br />
            Email: <a className="link-theme" href={`mailto:${CONTACT}`}>{CONTACT}</a><br />
            Website: <a {...ext} href="https://www.graffitian.com">www.graffitian.com</a>
          </p>
        </div>
      </div>
    </main>
  );
}
