import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-text">
          © 2026 CineVerse. Crafted for movie lovers.
        </div>
        <div className="footer-links">
          <Link to="/">Home</Link>
          <Link to="/browse">Browse</Link>
          <a href="https://github.com" target="_blank" rel="noreferrer">
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
