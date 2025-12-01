import React from "react";
import "./home.css";
import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="home-container">

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-text">
          <h1>Create Your Perfect Custom Jersey</h1>
          <p>
            Design jerseys in real-time 3D, customize colors, logos, text, and order instantly.
          </p>

          <div className="hero-buttons">
            <Link to="/builder" className="btn-primary">Start Designing</Link>
            <Link to="/shop" className="btn-secondary">Browse Shop</Link>
          </div>
        </div>

        <div className="hero-image">
          <img src="/images/jersey.jpg" alt="jersey Preview" />
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="feature-card">
          <img src="/images/icon-custom.png" alt="" />
          <h3>Full Customization</h3>
          <p>Change colors, fonts, patterns, add logos & more.</p>
        </div>

        <div className="feature-card">
          <img src="/images/icon-3d.png" alt="" />
          <h3>3D Live Preview</h3>
          <p>View your jersey from all angles in real-time.</p>
        </div>

        <div className="feature-card">
          <img src="/images/icon-delivery.png" alt="" />
          <h3>Fast Delivery</h3>
          <p>Get your custom jersey shipped within 7–10 days.</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <p>© {new Date().getFullYear()} JerseyPro — All rights reserved.</p>
      </footer>
    </div>
  );
}
