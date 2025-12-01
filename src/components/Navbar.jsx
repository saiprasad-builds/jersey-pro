import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./../styles/navbar.css";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const closeMenu = () => setOpen(false);

  return (
    <nav className="nav">
      <div className="nav-logo"><Link to="/">JerseyPro</Link></div>

      <ul className={`nav-links ${open ? "open" : ""}`}>
        <li><Link onClick={closeMenu} to="/">Home</Link></li>
        <li><Link onClick={closeMenu} to="/builder">Customize</Link></li>
        <li><Link onClick={closeMenu} to="/shop">Shop</Link></li>
        <li><Link onClick={closeMenu} to="/contact">Contact</Link></li>

        <li className="mobile-buttons">
          <button className="nav-btn login">Login</button>
          <button className="nav-btn primary">Get Started</button>
        </li>
      </ul>

      <div className="nav-right">
        <button className="nav-btn login">Login</button>
        <Link to="/builder"><button className="nav-btn primary">Get Started</button></Link>
      </div>

      <div className={`hamburger ${open ? "active" : ""}`} onClick={() => setOpen(!open)}>
        <span />
        <span />
        <span />
      </div>

      {open && <div className="nav-backdrop" onClick={() => setOpen(false)} />}
    </nav>
  );
}
