import { useState, useEffect, useRef } from "react";
import "./Navbar.css";

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  const closeMenu = () => setIsOpen(false);

  const navRef = useRef<HTMLElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      const clickedInsideNav = navRef.current?.contains(target);
      const clickedBurgerBtn = btnRef.current?.contains(target);

      if (!clickedInsideNav && !clickedBurgerBtn) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  return (
    <header className="navbar">
      <div className="navbar-container">
        {/* logo */}
        <a href="/" className="navbar-logo" onClick={closeMenu}></a>

        <div className="clock-container">
          <a href="time">
            <p>2026 11/24</p>
            <p>12:00</p>
          </a>
          <a href="wether">
            <div>我是</div>
            <div>天氣</div>
          </a>
        </div>

        {/* Mobile Burger Button|||*/}
        <button
          className="burger-btn"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle Navigation Menu"
          aria-expanded={isOpen}
          ref={btnRef}
        >
          <span className={`bar ${isOpen ? "open" : ""}`}></span>
          <span className={`bar ${isOpen ? "open" : ""}`}></span>
          <span className={`bar ${isOpen ? "open" : ""}`}></span>
        </button>

        {/* Links */}
        <nav className={`nav-menu ${isOpen ? "active" : ""}`} ref={navRef}>
          <a href="/" className="nav-item" onClick={closeMenu} title="Home">
            <div className="navbar-logo"></div>
            <p>Home</p>
          </a>
          <a href="/" className="nav-item" onClick={closeMenu}>
            <div className="test-blk"></div>
            <p>Home</p>
          </a>
          <a href="/" className="nav-item" onClick={closeMenu}>
            <p>Home</p>
          </a>
          <a href="/" className="nav-item" onClick={closeMenu}>
            <p>Home</p>
          </a>
          <a href="/" className="nav-item" onClick={closeMenu}>
            <p>Home</p>
          </a>
          <a href="/profile" className="nav-item" onClick={closeMenu}>
            Profile
          </a>
          <a href="/profile" className="nav-item" onClick={closeMenu} title="Profile">
            <svg
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <circle cx="12" cy="8" r="4"></circle>
              <path d="M20 21a8 8 0 0 0-16 0"></path>
            </svg>
          </a>
          {/* <a href="/logout" className="nav-item" onClick={closeMenu}>Logout</a> */}
        </nav>
      </div>
    </header>
  );
}
