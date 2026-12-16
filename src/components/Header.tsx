import { Columns2 } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
export function Header() {
  return (
    <header className="site-header">
      <a className="wordmark" href="/" aria-label="BeforeAfter home">
        <span className="brand-icon">
          <Columns2 size={21} />
        </span>
        Before<span className="muted-word">After</span>
      </a>
      <div className="header-right">
        <span className="tagline">Paste. Compare. Copy.</span>
        <ThemeToggle />
      </div>
    </header>
  );
}
