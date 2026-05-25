import React, { useEffect, useState, useCallback } from "react";
import API from "../api/axios";
import { useNavigate } from "react-router-dom";

export default function CustomerDashboard() {
  const [shops, setShops] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [userCoords, setUserCoords] = useState(null); // { lat, lng }
  const [locStatus, setLocStatus] = useState("idle"); // idle | locating | granted | denied | unsupported
  const navigate = useNavigate();

  // Fetch shops (optionally with user's location for dynamic distance)
  const fetchShops = useCallback(async (coords) => {
    setLoading(true);
    try {
      const params = coords ? { lat: coords.lat, lng: coords.lng } : {};
      const res = await API.get("/shops", { params });
      setShops(res.data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load shops");
    } finally {
      setLoading(false);
    }
  }, []);

  // Ask the browser for the user's current location
  const requestLocation = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setLocStatus("unsupported");
      fetchShops(null);
      return;
    }
    setLocStatus("locating");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setUserCoords(coords);
        setLocStatus("granted");
        fetchShops(coords);
      },
      (err) => {
        console.warn("Geolocation error:", err);
        setLocStatus("denied");
        // Still load shops without distance
        fetchShops(null);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, [fetchShops]);

  useEffect(() => {
    requestLocation();
  }, [requestLocation]);

  return (
    <div className="page">
      <div className="topbar">
        <h2 className="logo" onClick={() => navigate("/")} style={{cursor: "pointer"}}>🛍 NearShop</h2>
      </div>
      <div className="container">
        <h2>🏪 Nearby Shops</h2>

        {/* Location status / refresh control */}
        <div style={{ marginBottom: 15, display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          {locStatus === "locating" && <span>📡 Detecting your location…</span>}
          {locStatus === "granted" && userCoords && (
            <span style={{ color: "#2d7a2d" }}>
              📍 Using your location ({userCoords.lat.toFixed(4)}, {userCoords.lng.toFixed(4)})
            </span>
          )}
          {locStatus === "denied" && (
            <span style={{ color: "#b35900" }}>
              ⚠️ Location permission denied — distances are unavailable.
            </span>
          )}
          {locStatus === "unsupported" && (
            <span style={{ color: "#b35900" }}>
              ⚠️ Geolocation not supported by this browser.
            </span>
          )}
          <button
            type="button"
            className="btn-primary"
            onClick={requestLocation}
            style={{ padding: "6px 12px" }}
          >
            🔄 Refresh location
          </button>
        </div>

        {error && <div className="err" style={{marginBottom: "15px"}}>❌ {error}</div>}

        {loading ? (
          <p>Loading shops...</p>
        ) : shops.length === 0 ? (
          <p>No shops available yet.</p>
        ) : (
          <div className="grid">
            {shops.map((s) => (
              <div 
                key={s._id} 
                className="card shop-card" 
                onClick={() => navigate(`/customer/shop/${s._id}`)}
                style={{cursor: "pointer"}}
              >
                <div className="shop-emoji">🏪</div>
                <h3>{s.shopName}</h3>
                <p>📍 {s.location}</p>
                {s.distance && <p className="distance">📏 {s.distance}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}