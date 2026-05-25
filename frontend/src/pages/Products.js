import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import API from "../api/axios";
import { useNavigate } from "react-router-dom";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const load = async () => {
    try {
      setLoading(true);
      const res = await API.get("/products/mine");
      setProducts(res.data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("token")) return navigate("/login");
    load();
  }, [navigate]);

  const deleteProd = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      await API.delete(`/products/${id}`);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete product");
    }
  };

  const applyDiscount = async (id) => {
    const percent = prompt("Enter discount percent (0-100):");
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

  const removeDiscount = async (id) => {
    try {
      await API.put(`/products/${id}/remove-discount`);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to remove discount");
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <h1>📦 All Products</h1>
        {error && <div className="err" style={{marginBottom: "15px"}}>❌ {error}</div>}
        
        {loading ? (
          <p>Loading products...</p>
        ) : products.length === 0 ? (
          <p>No products yet. <a href="/dashboard/add" style={{color: "#6c5ce7", textDecoration: "none"}}>Add one now</a></p>
        ) : (
          <table className="product-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Discount</th>
                <th>Stock</th>
                <th>Expiry</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id}>
                  <td>{p.name}</td>
                  <td>{p.category}</td>
                  <td>₹{p.price.toFixed(2)}</td>
                  <td>{p.isDiscounted ? `₹${p.discountedPrice.toFixed(2)}` : "—"}</td>
                  <td>{p.stock}</td>
                  <td>{new Date(p.expiryDate).toLocaleDateString()}</td>
                  <td className="actions">
                    {p.isDiscounted ? (
                      <button className="btn-sm warn" onClick={() => removeDiscount(p._id)}>
                        Remove Disc.
                      </button>
                    ) : (
                      <button className="btn-sm green" onClick={() => applyDiscount(p._id)}>
                        Apply Disc.
                      </button>
                    )}
                    <button className="btn-sm red" onClick={() => deleteProd(p._id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </main>
    </div>
  );
}