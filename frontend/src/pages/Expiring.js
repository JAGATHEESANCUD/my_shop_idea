import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import API from "../api/axios";
import { useNavigate } from "react-router-dom";

export default function Expiring() {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const load = async () => {
    try {
      setLoading(true);
      const res = await API.get("/products/expiring?days=7");
      setProducts(res.data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load expiring products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("token")) return navigate("/login");
    load();
  }, [navigate]);

  const apply = async (id) => {
    const percent = prompt("Enter discount % (0-100):");
    if (!percent) return;
    
    const discountValue = parseFloat(percent);
    if (isNaN(discountValue) || discountValue < 0 || discountValue > 100) {
      setError("Please enter a valid discount percent (0-100)");
      return;
    }

    try {
      await API.put(`/products/${id}/discount`, { discountPercent: discountValue });
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to apply discount");
    }
  };

  const remove = async (id) => {
    try {
      await API.put(`/products/${id}/remove-discount`);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to remove discount");
    }
  };

  const daysLeft = (d) => {
    const diff = Math.ceil((new Date(d) - new Date()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <h1>⏰ Expiring Products</h1>
        <p>Products expiring within 7 days</p>
        {error && <div className="err" style={{marginBottom: "15px", marginTop: "10px"}}>❌ {error}</div>}
        
        {loading ? (
          <p>Loading expiring products...</p>
        ) : products.length === 0 ? (
          <p>✅ No products expiring soon!</p>
        ) : (
          <div className="grid">
            {products.map((p) => {
              const d = daysLeft(p.expiryDate);
              return (
                <div key={p._id} className={`card ${d <= 0 ? "urgent" : d <= 3 ? "warning" : ""}`}>
                  <h3>{p.name}</h3>
                  <p>📅 Expiry: {new Date(p.expiryDate).toLocaleDateString()}</p>
                  <p className="days-left">
                    {d <= 0 ? "⚠️ Expiring Today/Expired" : d === 1 ? "⚠️ 1 day left" : `⏰ ${d} days left`}
                  </p>
                  <p>💰 Price: ₹{p.price.toFixed(2)}</p>
                  {p.isDiscounted && (
                    <p className="discount-badge">🎉 Discounted: ₹{p.discountedPrice.toFixed(2)}</p>
                  )}
                  <div className="card-actions">
                    {p.isDiscounted ? (
                      <button className="btn-sm warn" onClick={() => remove(p._id)}>
                        Remove Discount
                      </button>
                    ) : (
                      <button className="btn-sm green" onClick={() => apply(p._id)}>
                        Apply Discount
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}