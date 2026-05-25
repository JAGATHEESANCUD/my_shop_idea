import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="home">
      <div className="topbar">
        <h2 className="logo">🛍 NearShop</h2>
        <div className="menu-wrap">
          <button className="menu-icon" onClick={() => setMenuOpen(!menuOpen)}>☰</button>
          {menuOpen && (
            <div className="dropdown">
              <div onClick={() => navigate("/login")}>I am a Shopkeeper</div>
            </div>
          )}
        </div>
      </div>

      <div className="hero">
        <h1>Discover Shops Near You</h1>
        <p>Browse products and discounts from nearby stores</p>
        <button className="btn-primary big" onClick={() => navigate("/customer")}>
          I am a Customer
        </button>
      </div>
    </div>
  );
}