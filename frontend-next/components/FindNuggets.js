"use client";
// Phone-only "OR / Find Nuggets" button with a pop-up menu (port of HomeSmall).
import { useLayoutEffect, useState } from "react";
import Link from "next/link";
import { Modal } from "react-bootstrap";

import { SECTION_LINKS } from "./SectionLinks";

export default function FindNuggets() {
  const [open, setOpen] = useState(false);
  const [menuKey, setMenuKey] = useState(0);

  // Next.js keeps the homepage mounted but hidden after navigating away, which
  // cuts off the menu's fade-out and leaves it invisible but still covering the
  // page on return. This cleanup runs when the page is hidden: close the menu,
  // and change its key so it starts fresh instead of stuck halfway closed.
  useLayoutEffect(() => {
    return () => {
      setOpen(false);
      setMenuKey((k) => k + 1);
    };
  }, []);

  return (
    <div className="d-sm-none pb-small-home">
      <div className="row align-items-center text-center my-4 mx-1">
        <div className="col break-line" />
        <div className="col-1 p-0">OR</div>
        <div className="col break-line" />
      </div>
      <button type="button" className="btn btn-theme py-3 px-5" onClick={() => setOpen(true)}>Find Nuggets</button>
      <Modal key={menuKey} show={open} onHide={() => setOpen(false)} centered className="px-2">
        <Modal.Body>
          {SECTION_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="btn btn-theme btn-block my-3" onClick={() => setOpen(false)}>
              {l.label}
            </Link>
          ))}
        </Modal.Body>
      </Modal>
    </div>
  );
}
