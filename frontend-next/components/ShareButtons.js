"use client";
// The share buttons are the only part of the quote page that needs the browser
// (navigator.share), so only this small piece is a client component.
import { FaXTwitter } from "react-icons/fa6";
import { FiShare } from "react-icons/fi";

export default function ShareButtons({ url, text, author }) {
  // Build share links from the quote's own URL rather than window.location,
  // so the server can render them too.
  const message = `"${text}" - ${author}`;
  const xHref = `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(message)}`;
  const truthHref = `https://truthsocial.com/share?text=${encodeURIComponent(`${url} - ${message}`)}`;

  const nativeShare = () => {
    if (navigator.share) {
      navigator.share({ title: "1001 Nuggets", text: message, url });
    } else {
      navigator.clipboard?.writeText(url);
      alert("Link copied to clipboard");
    }
  };

  return (
    <>
      <a className="mx-2 share-button" target="_blank" rel="noreferrer" href={xHref} id="share-X" aria-label="Share on X">
        <FaXTwitter />
      </a>
      <a className="mx-2 share-button share-truth" target="_blank" rel="noreferrer" href={truthHref} aria-label="Share on Truth Social">
        <img src="/assets/images/truthsocial.png" alt="TS" loading="lazy" />
      </a>
      <button type="button" className="mx-2 btn p-0 border-0 bg-transparent" onClick={nativeShare} aria-label="Share">
        <FiShare className="text-white cool-share-button" />
      </button>
    </>
  );
}
