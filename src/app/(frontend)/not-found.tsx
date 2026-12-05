import Link from "next/link";
import Icon from "@/components/Icon";

export default function NotFound() {
  return (
    <main id="main-content" className="hero">
      <div className="eyebrow">
        <span className="lang-badge py">404</span>
        <span>Topic not found</span>
      </div>
      <h1>This topic does not exist yet.</h1>
      <p>We could not find that documentation page. Head back home or press ⌘K to search.</p>
      <Link href="/en" className="btn-secondary">
        <Icon name="arrow-left" size={16} />
        <span>Back to home</span>
      </Link>
    </main>
  );
}
