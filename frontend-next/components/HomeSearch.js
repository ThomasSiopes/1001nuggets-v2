"use client";
// The big search box on the homepage (port of the forms in LargeHome/HomeSmall).
import { useState } from "react";
import { useRouter } from "next/navigation";
import { FaSearch } from "react-icons/fa";

export default function HomeSearch() {
  const router = useRouter();
  const [term, setTerm] = useState("");
  const ready = term.trim().length > 3;

  const onSubmit = (e) => {
    e.preventDefault();
    if (ready) router.push(`/search/${encodeURIComponent(term.trim())}`);
  };

  return (
    <form className="row align-items-center mx-3 mx-sm-0 px-sm-4 mt-5 mb-sm-4" onSubmit={onSubmit} role="search">
      <div className="col-10 col-sm-11 p-0 px-sm-2">
        <input
          type="text"
          id="homeSearchLarge"
          placeholder="Search Nuggets..."
          aria-label="Search quotes"
          className="rounded width100 text-center py-2"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
        />
      </div>
      <div className="col-2 col-sm-1 p-0 px-sm-2">
        <button className="btn btn-theme" type="submit" disabled={!ready} aria-label="Search">
          <FaSearch />
        </button>
      </div>
    </form>
  );
}
