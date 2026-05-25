const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors({
  origin: process.env.NODE_ENV === "production" ? process.env.CLIENT_URL : "*",
  credentials: true
}));
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/shops", require("./routes/shopRoutes"));
app.use("/api/products", require("./routes/productRoutes"));

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", message: "Server is running" });
});

// Error handling for 404
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Error:", err);
  res.status(err.status || 500).json({ 
    message: err.message || "Internal server error" 
  });
});

// Connect MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("✅ MongoDB connected");
  } catch (err) {
    console.error("❌ MongoDB connection error:", err.message);
    process.exit(1);
  }
};

connectDB();

// Seed admin/shopkeeper default (run once)
const Shopkeeper = require("./models/Shopkeeper");
const bcrypt = require("bcryptjs");
const seedDB = async () => {
  try {
    const exists = await Shopkeeper.findOne({ username: "shop1" });
    if (!exists) {
      const hashed = await bcrypt.hash("shop123", 10);
      await Shopkeeper.create({
        username: "shop1",
        password: hashed,
        shopName: "Fresh Mart",
        location: "MG Road, Bangalore",
        // Approx. MG Road, Bangalore
        latitude: 12.9756,
        longitude: 77.6050,
      });
      console.log("🏪 Default shopkeeper created: shop1 / shop123");
    }
  } catch (e) {
    console.error("Seeding error:", e);
  }
};

seedDB();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 Environment: ${process.env.NODE_ENV || "development"}`);
});