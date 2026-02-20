import { useState, useEffect, useRef } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import {
  FiSearch,
  FiUser,
  FiLogOut,
  FiBookmark,
  FiMenu,
  FiX,
} from "react-icons/fi";
import { useAuth } from "../context/useAuth";

export default function Navbar() {
  const { user, dispatch } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [dropdown, setDropdown] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const dropdownRef = useRef();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdown(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/browse?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  const handleLogout = () => {
    dispatch({ type: "LOGOUT" });
    setDropdown(false);
    navigate("/");
  };

  return (
    <nav className={`navbar ${scrolled ? "scrolled" : ""}`}>
      <Link to="/" className="nav-logo">
        <div className="logo-icon">🎬</div>
        CineVerse
      </Link>

      <div className={`nav-links ${mobileOpen ? "mobile-open" : ""}`}>
        <NavLink
          to="/"
          className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          onClick={() => setMobileOpen(false)}
        >
          Home
        </NavLink>
        <NavLink
          to="/browse"
          className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          onClick={() => setMobileOpen(false)}
        >
          Browse
        </NavLink>
      </div>

      <div className="nav-actions">
        <form className="nav-search" onSubmit={handleSearch}>
          <FiSearch size={16} />
          <input
            type="text"
            placeholder="Search movies..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>

        {user ? (
          <div style={{ position: "relative" }} ref={dropdownRef}>
            <div className="nav-avatar" onClick={() => setDropdown(!dropdown)}>
              {user.username[0].toUpperCase()}
            </div>
            <AnimatePresence>
              {dropdown && (
                <motion.div
                  className="nav-dropdown"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <div
                    style={{ padding: "0.5rem 1rem", marginBottom: "0.3rem" }}
                  >
                    <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>
                      {user.username}
                    </div>
                    <div
                      style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}
                    >
                      {user.email}
                    </div>
                  </div>
                  <div className="nav-dropdown-divider" />
                  <Link
                    to={`/profile/${user.id}`}
                    className="nav-dropdown-item"
                    onClick={() => setDropdown(false)}
                  >
                    <FiUser size={16} /> My Profile
                  </Link>
                  <Link
                    to={`/profile/${user.id}?tab=watchlist`}
                    className="nav-dropdown-item"
                    onClick={() => setDropdown(false)}
                  >
                    <FiBookmark size={16} /> Watchlist
                  </Link>
                  <div className="nav-dropdown-divider" />
                  <div
                    className="nav-dropdown-item danger"
                    onClick={handleLogout}
                  >
                    <FiLogOut size={16} /> Sign Out
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          <Link to="/login" className="btn btn-primary btn-sm">
            Sign In
          </Link>
        )}

        <button
          className="mobile-menu-btn"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <FiX /> : <FiMenu />}
        </button>
      </div>
    </nav>
  );
}
