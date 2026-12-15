"use client";
// "use client" = this component needs the browser (menu toggle, typing in the
// search box). It is still rendered to HTML on the server first, so the links
// are visible to Google without JavaScript.
//
// Port of frontend/src/components/NavBar. Changes: react-router's Link/NavLink
// became next/link, and the search modal (which used Apollo) is replaced for
// now by a plain redirect to /search/<term>. Bring the preview modal back once
// the search page is migrated.
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navbar, Container, Nav, Col, Button, Form, Card } from "react-bootstrap";

const LINKS = [
  { href: "/authors", label: "Authors" },
  { href: "/topics", label: "Topics" },
  { href: "/collections", label: "Collections" },
  { href: "/glossary", label: "Glossary" },
  { href: "/publications", label: "Publications" },
];

function SearchForm({ inputClass, inputCols, buttonCols, formClass }) {
  const router = useRouter();
  const [term, setTerm] = useState("");

  const onSubmit = (e) => {
    e.preventDefault();
    router.push(`/search/${encodeURIComponent(term.trim())}`);
  };

  return (
    <Form className={formClass} onSubmit={onSubmit} role="search">
      <Col xs={inputCols} className="align-items-center d-flex px-1">
        <input
          type="text"
          placeholder="Search..."
          aria-label="Search quotes"
          className={inputClass}
          value={term}
          onChange={(e) => setTerm(e.target.value)}
        />
      </Col>
      <Col xs={buttonCols} className="px-1">
        <Button variant="theme" className="btn-block" disabled={term.trim().length <= 3} type="submit">
          Search
        </Button>
      </Col>
    </Form>
  );
}

export default function NavBar() {
  return (
    <Navbar variant="light" bg="light" expand="lg" className="py-3">
      {/* Desktop */}
      <Container className="d-none d-md-flex">
        <Link className="navbar-brand me-0 p-0" href="/">
          <img id="nav-icon" src="/assets/images/N_IconGoldTransparentTiny.png" alt="1001 Nuggets home" />
        </Link>
        <Navbar.Toggle aria-controls="nav-desktop" />
        <Navbar.Collapse id="nav-desktop" className="mx-2">
          <Nav className="me-auto justify-content-center text-center">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="nav-link">{l.label}</Link>
            ))}
          </Nav>
          <Nav className="ms-auto">
            <SearchForm
              formClass="row text-center mx-auto mt-2 max-width-100"
              inputClass="rounded width100 text-start"
              inputCols={8}
              buttonCols={4}
            />
          </Nav>
        </Navbar.Collapse>
      </Container>

      {/* Mobile */}
      <Container className="d-flex d-md-none">
        <Link className="navbar-brand me-0 p-0" href="/">
          <img id="nav-icon" src="/assets/images/N_IconGoldTransparentTiny.png" alt="1001 Nuggets home" />
        </Link>
        <Navbar.Toggle aria-controls="nav-mobile" />
        <Navbar.Collapse id="nav-mobile" className="mx-2">
          <Card className="border-none mt-2">
            <Card.Body className="px-5">
              <SearchForm formClass="row" inputClass="formInput rounded text-start" inputCols={7} buttonCols={5} />
            </Card.Body>
            <Card.Footer className="px-5">
              {LINKS.map((l) => (
                <Link key={l.href} href={l.href} className="btn btn-theme btn-block my-3">{l.label}</Link>
              ))}
            </Card.Footer>
          </Card>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
