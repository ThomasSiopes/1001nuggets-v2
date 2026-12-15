// Port of frontend/src/components/TopicButton. Renders plain links styled as
// buttons, so it works in server components and Google can follow every link.
import Link from "next/link";

const LINK_CLASS = { related: "link-related", unrelated: "link-unrelated" };

export default function TopicButton({ type, name, realID, theme }) {
  if (!realID) return <span>{name}</span>;
  const href = `/topic/${realID}`;

  switch (type) {
    case "button":
      return <Link href={href} className={`btn btn-${theme} mx-1 mb-2`}>{name}</Link>;
    case "button-block":
      return <Link href={href} className={`btn btn-${theme} btn-block`}>{name}</Link>;
    case "link":
      return <Link href={href} className={LINK_CLASS[theme] || "link-theme"}>{name}</Link>;
    default:
      return <span>{name}</span>;
  }
}
