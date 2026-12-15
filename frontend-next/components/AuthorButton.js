// Port of frontend/src/components/AuthorButton (server-safe, plain links).
import Link from "next/link";

export default function AuthorButton({ type, name, realID, whitened, theme }) {
  if (!realID) return <span>{name}</span>;
  const href = `/author/${realID}`;

  switch (type) {
    case "button":
      return <Link href={href} className="btn btn-theme">{name}</Link>;
    case "button-block":
      return <Link href={href} className={`btn btn-${theme} btn-block`}>{name}</Link>;
    case "link":
      return <Link href={href} className={whitened ? "link-weak" : "link-theme"}>{name}</Link>;
    default:
      return <span>{name}</span>;
  }
}
