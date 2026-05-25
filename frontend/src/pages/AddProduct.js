import React, { useState, useRef, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import API from "../api/axios";
import { Html5Qrcode } from "html5-qrcode";
import { useNavigate } from "react-router-dom";

export default function AddProduct() {
  const navigate = useNavigate();
  useEffect(() => {
    if (!localStorage.getItem("token")) navigate("/login");
  }, [navigate]);

  const [form, setForm] = useState({
    name: "", 
    category: "General", 
    price: "", 
    stock: "",
    expiryDate: "", 
    barcode: "",
  });
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const scannerRef = useRef(null);

  const handle = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const validateForm = () => {
    if (!form.name.trim()) return "Product name is required";
    if (!form.price || form.price <= 0) return "Price must be greater than 0";
    if (!form.stock || form.stock < 0) return "Stock cannot be negative";
    if (!form.expiryDate) return "Expiry date is required";
    const expiryDate = new Date(form.expiryDate);
    if (expiryDate <= new Date()) return "Expiry date must be in the future";
    return null;
  };

  const submit = async (e) => {
    e.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    setError("");
    
    try {
      await API.post("/products", {
        ...form,
        price: +form.price,
        stock: +form.stock,
      });
      setSuccess("✅ Product added successfully!");
      setForm({ name: "", category: "General", price: "", stock: "", expiryDate: "", barcode: "" });
      setTimeout(() => setSuccess(""), 3000);
    } catch (e) {
      setError(e.response?.data?.message || "Failed to add product");
    } finally {
      setLoading(false);
    }
  };

  const startScanner = async () => {
    setScanning(true);
    setError("");
    setTimeout(async () => {
      const scanner = new Html5Qrcode("reader");
      scannerRef.current = scanner;
      try {
        await scanner.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: 250 },
          (decoded) => {
            setForm((f) => ({ ...f, barcode: decoded, name: f.name || `Product ${decoded.slice(-4)}` }));
            stopScanner();
            setSuccess("✅ Barcode scanned!");
            setTimeout(() => setSuccess(""), 2000);
          }
        );
      } catch (err) {
        setError("Camera not available or permission denied");
        setScanning(false);
      }
    }, 100);
  };

  const stopScanner = async () => {
    if (scannerRef.current) {
      try { 
        await scannerRef.current.stop(); 
      } catch {}
      scannerRef.current.clear();
    }
    setScanning(false);
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <h1>➕ Add Product</h1>
        <div className="form-wrap">
          <form onSubmit={submit} className="product-form">
            {error && <div className="err" style={{marginBottom: "10px"}}>❌ {error}</div>}
            {success && <div style={{color: "#00b894", marginBottom: "10px"}}>{success}</div>}
            
            <label>Product Name *</label>
            <input 
              name="name" 
              value={form.name} 
              onChange={handle} 
              placeholder="e.g., Fresh Milk" 
              required 
              disabled={loading}
            />

            <label>Category</label>
            <input 
              name="category" 
              value={form.category} 
              onChange={handle}
              placeholder="e.g., Dairy"
              disabled={loading}
            />

            <label>Price (₹) *</label>
            <input 
              name="price" 
              type="number" 
              step="0.01"
              value={form.price} 
              onChange={handle} 
              placeholder="0.00"
              required 
              disabled={loading}
            />

            <label>Stock Quantity *</label>
            <input 
              name="stock" 
              type="number" 
              value={form.stock} 
              onChange={handle}
              placeholder="0"
              required 
              disabled={loading}
            />

            <label>Expiry Date *</label>
            <input 
              name="expiryDate" 
              type="date" 
              value={form.expiryDate} 
              onChange={handle} 
              required 
              disabled={loading}
            />

            <label>Barcode (Optional)</label>
            <div className="row">
              <input 
                name="barcode" 
                value={form.barcode} 
                onChange={handle} 
                placeholder="Scan or type barcode" 
                disabled={loading}
              />
              <button 
                type="button" 
                className="btn-sm" 
                onClick={startScanner}
                disabled={loading || scanning}
              >
                📷 {scanning ? "Scanning..." : "Scan"}
              </button>
            </div>

            <button className="btn-primary" disabled={loading}>
              {loading ? "Adding..." : "Add Product"}
            </button>
          </form>

          {scanning && (
            <div className="scanner-box">
              <h3>📷 Scan Barcode</h3>
              <div id="reader" style={{ width: "100%", maxWidth: 300 }}></div>
              <button className="btn-sm red" onClick={stopScanner} style={{marginTop: "10px"}}>✕ Stop</button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}