// Port of frontend/src/components/QuoteCardText: wraps listed words in
// <span class="censor"> so the CSS can blur them. Works on server and client.
const CENSORS = new Set(["BULLSHIT", "BULLSHITTING", "SHIT", "SHITTING", "SHITTY", "FUCK", "FUCKING", "FUCKED", "N*GGER", "NIGGER"]);

export default function QuoteText({ text = "" }) {
  return text.split(/(\s+)/).map((word, i) => {
    const censored = CENSORS.has(word.toUpperCase().replace(/[^\w]/g, ""));
    return censored ? <span className="censor" key={i}>{word}</span> : word;
  });
}
