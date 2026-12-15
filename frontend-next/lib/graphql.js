import "server-only";

// Server-side GraphQL helper. Pages call this while they render on the server,
// so the data is already inside the HTML that Google downloads.
const API_ORIGIN = process.env.API_ORIGIN || "http://127.0.0.1:3001";

export async function graphql(query, variables = {}) {
  const res = await fetch(`${API_ORIGIN}/graphql`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });

  // Throw on server/network trouble instead of returning null, so an outage
  // never gets cached as "this quote doesn't exist".
  if (!res.ok) throw new Error(`GraphQL request failed: ${res.status}`);

  const json = await res.json();
  if (json.errors?.length) throw new Error(json.errors[0].message);
  return json.data;
}
