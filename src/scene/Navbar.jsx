import React, { useState } from "react";
import "./navbar.css";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  // Close menu when clicking a link
  const closeMenu = () => setOpen(false);

  return (
    <nav className="nav">

      {/* Logo */}
      <div className="nav-logo">JerseyPro</div>

      {/* Desktop + Mobile Menu */}
      <ul className={`nav-links ${open ? "open" : ""}`}>
        <li><a onClick={closeMenu} href="/">Home</a></li>
        <li><a onClick={closeMenu} href="/builder">Customize</a></li>
        <li><a onClick={closeMenu} href="/shop">Shop</a></li>
        <li><a onClick={closeMenu} href="/contact">Contact</a></li>

        {/* Buttons visible inside mobile menu */}
        <li className="mobile-buttons">
          <button className="nav-btn login">Login</button>
          <button className="nav-btn primary">Get Started</button>
        </li>
      </ul>

      {/* Desktop Buttons */}
      <div className="nav-right">
        <button className="nav-btn login">Login</button>
        <button className="nav-btn primary">Get Started</button>
      </div>

      {/* Hamburger Button */}
      <div className={`hamburger ${open ? "active" : ""}`} onClick={() => setOpen(!open)}>
        <span />
        <span />
        <span />
      </div>

      {/* BACKDROP for mobile menu */}
      {open && <div className="nav-backdrop" onClick={() => setOpen(false)} />}
    </nav>
  );
}
