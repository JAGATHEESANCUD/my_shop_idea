import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import API from "../api/axios";
import { useNavigate } from "react-router-dom";

export default function ShopkeeperDashboard() {
  const [stats, setStats] = useState({ total: 0, sold: 0, expiring: 0 });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!localStorage.getItem("token")) return navigate("/login");
    
    const fetchStats = async () => {
      try {
        const res = await API.get("/products/stats");
        setStats(res.data);
        setError("");
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [navigate]);

  const shop = JSON.parse(localStorage.getItem("shop") || "{}");

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <h1>📊 Dashboard Overview</h1>
        {shop.location && (
          <p style={{color: "#666", marginBottom: "20px"}}>📍 {shop.location}</p>
        )}
        
        {error && <div className="err" style={{marginBottom: "15px"}}>❌ {error}</div>}

        {loading ? (
          <p>Loading dashboard...</p>
        ) : (
          <>
            <div className="stats-grid">
              <div className="stat-card blue">
                <h3>Total Products</h3>
                <p>{stats.total}</p>
              </div>
              <div className="stat-card green">
                <h3>Products Sold</h3>
                <p>{stats.sold}</p>
              </div>
              <div className="stat-card red">
                <h3>Expiring Soon</h3>
                <p>{stats.expiring}</p>
              </div>
            </div>
            <div style={{marginTop: "25px"}}>
              <button 
                className="btn-primary" 
                onClick={() => navigate("/dashboard/expiring")}
                style={{marginRight: "10px"}}
              >
                View Expiring Products
              </button>
              <button 
                className="btn-primary" 
                onClick={() => navigate("/dashboard/products")}
                style={{background: "#2d3436"}}
              >
                View All Products
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}