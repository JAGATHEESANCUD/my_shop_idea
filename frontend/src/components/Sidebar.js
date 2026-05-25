import React from "react";
import { NavLink, useNavigate } from "react-router-dom";

export default function Sidebar() {
  const navigate = useNavigate();
  const shop = JSON.parse(localStorage.getItem("shop") || "{}");
  const logout = () => {
    localStorage.clear();
    navigate("/");
  };
  return (
    <aside className="sidebar">
      <h2>🛍 NearShop</h2>
      <p className="shop-name">{shop.shopName}</p>
      <nav>
        <NavLink to="/dashboard" end>📊 Dashboard</NavLink>
        <NavLink to="/dashboard/products">📦 Products</NavLink>
        <NavLink to="/dashboard/expiring">⏰ Expiring</NavLink>
        <NavLink to="/dashboard/add">➕ Add Product</NavLink>
      </nav>
      <button className="logout" onClick={logout}>Logout</button>
    </aside>
  );
}