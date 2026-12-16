"use client";
// The grid of quote cards plus the pop-up carousel, used by author and topic pages.
// Port of frontend/src/components/QuoteCard + the column layout in Author.js/Topic.js.
//
// Changes from the old version:
// - Each quote appears once in the HTML. The old 3-column layout rendered some
//   quotes twice and hid one copy with CSS; CSS columns now do the layout.
// - Each card's text is a real link to /quote/<id>, so Google can find every
//   quote page. A normal click still opens the pop-up as before;
//   ctrl/cmd-click opens the quote page in a new tab.
// - One shared pop-up for the whole page instead of one per card.
import { useState } from "react";
import { Modal, Carousel, Container } from "react-bootstrap";
import { FaXTwitter } from "react-icons/fa6";
import { FiShare } from "react-icons/fi";
import { MdKeyboardArrowLeft, MdKeyboardArrowRight } from "react-icons/md";

import AuthorButton from "./AuthorButton";
import TopicButton from "./TopicButton";
import QuoteText from "./QuoteText";

const SITE_URL = "https://www.1001nuggets.com";
const AMAZON_URL = "https://www.amazon.com/dp/B0H4GKDCGB?binding=paperback&ref=dbs_dp_rwt_sb_pc_tpbk";

export default function QuoteBrowser({ quotes }) {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(0);
  const [fontSize, setFontSize] = useState(23);

  const show = (i) => {
    setCurrent(i);
    setOpen(true);
  };

  const onLinkClick = (e, i) => {
    // Let ctrl/cmd/shift/middle-click behave like a normal link.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    show(i);
  };

  return (
    <>
      <div className="quote-columns">
        {quotes.map((q, i) => (
          <div className="quote-columns-item mb-3" key={q.realID}>
            <div className="card">
              <div className="card-body quote-card rounded" onClick={() => show(i)}>
                <a href={`/quote/${q.realID}`} className="quote-card-link" onClick={(e) => { e.stopPropagation(); onLinkClick(e, i); }}>
                  <p className="card-text font-poppins text-center fw-bold"><QuoteText text={q.quoteText} /></p>
                </a>
                {q.author && (
                  <p className="text-end mb-0" onClick={(e) => e.stopPropagation()}>
                    <strong><AuthorButton type="link" name={q.author} realID={q.authorRealID} /></strong>
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal show={open} onHide={() => setOpen(false)} centered aria-label="Quote viewer">
        <Modal.Header className="text-theme" closeButton />
        <input
          type="range"
          className="mx-2 slider"
          min="17"
          max="35"
          value={fontSize}
          aria-label="Text size"
          onChange={(e) => setFontSize(Number(e.target.value))}
        />
        <Carousel
          activeIndex={current}
          onSelect={setCurrent}
          indicators={false}
          interval={null}
          touch
          wrap={false}
          prevIcon={<MdKeyboardArrowLeft stroke="black" fill="black" />}
          nextIcon={<MdKeyboardArrowRight stroke="black" fill="black" />}
        >
          {quotes.map((q, i) => (
            <Carousel.Item key={q.realID}>
              {Math.abs(i - current) <= 1 ? <Slide quote={q} fontSize={fontSize} /> : <div style={{ minHeight: 200 }} />}
            </Carousel.Item>
          ))}
          <Carousel.Item>
            <div className="text-center quote-card py-5">
              <a className="btn btn-theme" href={AMAZON_URL}>See more on Amazon</a>
            </div>
          </Carousel.Item>
        </Carousel>
      </Modal>
    </>
  );
}

function Slide({ quote, fontSize }) {
  const url = `${SITE_URL}/quote/${quote.realID}`;
  const message = `"${quote.quoteText}" - ${quote.author}`;

  const nativeShare = () => {
    if (navigator.share) navigator.share({ title: "1001 Nuggets", text: message, url });
    else {
      navigator.clipboard?.writeText(url);
      alert("Link copied to clipboard");
    }
  };

  return (
    <>
      <Container className="quote-card quote-card-m py-4">
        <Container className="font-poppins">
          <strong>
            <p className="quote-modal-text text-center targetText" style={{ fontSize: `${fontSize}px` }}>
              <QuoteText text={quote.quoteText} />
            </p>
          </strong>
        </Container>
        <Container className="mt-3 pe-4 text-end">
          <strong>{quote.author && <AuthorButton type="link" name={quote.author} realID={quote.authorRealID} />}</strong>
        </Container>
        <Container className="justify-content-center text-center mt-2 align-items-center">
          <a className="mx-2 share-button share-X" target="_blank" rel="noreferrer" aria-label="Share on X"
            href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(message)}`}>
            <FaXTwitter />
          </a>
          <a className="mx-2 share-button share-truth" target="_blank" rel="noreferrer" aria-label="Share on Truth Social"
            href={`https://truthsocial.com/share?text=${encodeURIComponent(`${url} - ${message}`)}`}>
            <img src="/assets/images/truthsocial.png" alt="TS" loading="lazy" />
          </a>
          <button type="button" className="mx-2 btn p-0 border-0 bg-transparent" onClick={nativeShare} aria-label="Share">
            <FiShare className="text-white cool-share-button" />
          </button>
          <a className="mx-2 link-weak small" href={`/quote/${quote.realID}`}>Open quote page</a>
        </Container>
      </Container>

      {quote.topicDetails?.length > 0 && (
        <Modal.Footer className="justify-content-center align-items-center text-center">
          <div className="width100">
            {quote.topicDetails.map((t) => (
              <TopicButton key={t.realID} type="button" name={t.name} realID={t.realID} theme="weak" />
            ))}
          </div>
          <div className="text-start text-theme mx-2">
            {quote.relatedTopicDetails?.map((t, i) => (
              <span key={`r-${t.realID}`}>
                {i > 0 && "; "}
                <u><TopicButton type="link" name={t.name} realID={t.realID} theme="related" /></u>
              </span>
            ))}
            {quote.unrelatedTopicDetails?.map((t) => (
              <span key={`u-${t.realID}`}>
                {"; "}
                <u><TopicButton type="link" name={t.name} realID={t.realID} theme="unrelated" /></u>
              </span>
            ))}
          </div>
        </Modal.Footer>
      )}
    </>
  );
}
