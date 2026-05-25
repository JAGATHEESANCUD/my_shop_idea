import React, { useEffect, useState } from "react";
import API from "../api/axios";
import { useParams, useNavigate } from "react-router-dom";

export default function ShopProducts() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [shop, setShop] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [shopRes, productsRes] = await Promise.all([
          API.get(`/shops/${id}`),
          API.get(`/products/store/${id}`)
        ]);
        setShop(shopRes.data);
        setProducts(productsRes.data);
        setError("");
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load shop products");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  return (
    <div className="page">
      <div className="topbar">
        <h2 className="logo" onClick={() => navigate("/")} style={{cursor: "pointer"}}>🛍 NearShop</h2>
      </div>
      <div className="container">
        <button className="back-btn" onClick={() => navigate("/customer")}>← Back to Shops</button>
        
        {loading ? (
          <p>Loading...</p>
        ) : error ? (
          <div><div className="err" style={{marginBottom: "15px"}}>❌ {error}</div></div>
        ) : (
          <>
            {shop && (
              <div className="shop-header">
                <h2>🏪 {shop.shopName}</h2>
                <p>📍 {shop.location}</p>
                {shop.distance && <p>📏 {shop.distance}</p>}
              </div>
            )}
            
            {products.length === 0 ? (
              <p>No products available from this shop.</p>
            ) : (
              <div className="grid">
                {products.map((p) => (
                  <div key={p._id} className="card product-card">
                    <h3>{p.name}</h3>
                    <p className="category">{p.category}</p>
                    {p.isDiscounted ? (
                      <div>
                        <span className="old-price">₹{p.price.toFixed(2)}</span>
                        <span className="new-price">₹{p.discountedPrice.toFixed(2)}</span>
                        <div className="discount-badge">🎉 Discount Available</div>
                      </div>
                    ) : (
                      <div className="price">₹{p.price.toFixed(2)}</div>
                    )}
                    <div className={`stock ${p.stock > 0 ? "in" : "out"}`}>
                      {p.stock > 0 ? `✅ In Stock (${p.stock})` : "❌ Out of Stock"}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}