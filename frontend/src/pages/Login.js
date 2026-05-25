import React, { useState, useEffect } from "react";
import API from "../api/axios";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Check if already logged in
  useEffect(() => {
    if (localStorage.getItem("token")) {
      navigate("/dashboard");
    }
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErr("");
    
    if (!username.trim() || !password.trim()) {
      setErr("Username and password are required");
      return;
    }

    if (password.length < 6) {
      setErr("Invalid credentials");
      return;
    }

    setLoading(true);
    try {
      const res = await API.post("/auth/login", { username, password });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("shop", JSON.stringify(res.data.shop));
      navigate("/dashboard");
    } catch (e) {
      setErr(e.response?.data?.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <form className="login-box" onSubmit={handleLogin}>
        <h2>🏪 Shopkeeper Login</h2>
        <input 
          value={username} 
          onChange={(e) => setUsername(e.target.value)} 
          placeholder="Username" 
          required 
          disabled={loading}
        />
        <input 
          type="password" 
          value={password} 
          onChange={(e) => setPassword(e.target.value)} 
          placeholder="Password" 
          required 
          disabled={loading}
        />
        {err && <div className="err">❌ {err}</div>}
        <button className="btn-primary" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
        <p className="hint">Demo: shop1 / shop123</p>
        <hr style={{margin: "10px 0", opacity: 0.3}} />
        <p className="hint">No account? <a href="#" style={{color: "#6c5ce7", textDecoration: "none"}}>Contact admin</a></p>
      </form>
    </div>
  );
}