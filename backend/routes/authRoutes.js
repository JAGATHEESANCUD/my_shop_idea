const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Shopkeeper = require("../models/Shopkeeper");

router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ message: "Username and password are required" });
    }

    const shop = await Shopkeeper.findOne({ username: username.toLowerCase() });
    if (!shop) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const valid = await bcrypt.compare(password, shop.password);
    if (!valid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: shop._id, username: shop.username, shopName: shop.shopName },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );
    
    res.json({ 
      token, 
      shop: { 
        id: shop._id, 
        shopName: shop.shopName, 
        username: shop.username,
        location: shop.location
      } 
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Server error during login" });
  }
});

// Admin creates shopkeeper (for demo, open route)
router.post("/register", async (req, res) => {
  try {
    const { username, password, shopName, location, distance, latitude, longitude } = req.body;
    
    // Validation
    if (!username || !password || !shopName || !location) {
      return res.status(400).json({ 
        message: "Username, password, shop name, and location are required" 
      });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    // Check if username exists
    const existing = await Shopkeeper.findOne({ username: username.toLowerCase() });
    if (existing) {
      return res.status(400).json({ message: "Username already exists" });
    }

    // Coerce coordinates to numbers if provided
    const lat = latitude !== undefined && latitude !== null && latitude !== ""
      ? Number(latitude) : null;
    const lng = longitude !== undefined && longitude !== null && longitude !== ""
      ? Number(longitude) : null;

    const hashed = await bcrypt.hash(password, 10);
    const shop = await Shopkeeper.create({ 
      username: username.toLowerCase(), 
      password: hashed, 
      shopName, 
      location, 
      distance,
      latitude: Number.isFinite(lat) ? lat : null,
      longitude: Number.isFinite(lng) ? lng : null
    });
    
    res.status(201).json({ 
      message: "Shopkeeper created successfully", 
      shop: {
        id: shop._id,
        shopName: shop.shopName,
        username: shop.username,
        location: shop.location
      }
    });
  } catch (err) {
    console.error("Register error:", err);
    if (err.message.includes("validation failed")) {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: "Server error during registration" });
  }
});

module.exports = router;