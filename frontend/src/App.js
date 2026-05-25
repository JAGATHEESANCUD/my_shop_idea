import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import CustomerDashboard from "./pages/CustomerDashboard";
import ShopProducts from "./pages/ShopProducts";
import Login from "./pages/Login";
import ShopkeeperDashboard from "./pages/ShopkeeperDashboard";
import Products from "./pages/Products";
import Expiring from "./pages/Expiring";
import AddProduct from "./pages/AddProduct";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/customer" element={<CustomerDashboard />} />
        <Route path="/customer/shop/:id" element={<ShopProducts />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<ShopkeeperDashboard />} />
        <Route path="/dashboard/products" element={<Products />} />
        <Route path="/dashboard/expiring" element={<Expiring />} />
        <Route path="/dashboard/add" element={<AddProduct />} />
      </Routes>
    </BrowserRouter>
  );
}
export default App;