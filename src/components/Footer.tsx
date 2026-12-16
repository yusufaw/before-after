import { ShieldCheck } from "lucide-react";
export function Footer() {
  return (
    <footer>
      <span>
        <ShieldCheck size={15} /> Your images never leave your browser.
      </span>
      <span>
        Made by{" "}
        <a href="https://yusufaw.me" target="_blank" rel="noreferrer">
          Yusuf <span aria-hidden="true">↗</span>
        </a>
      </span>
    </footer>
  );
}
