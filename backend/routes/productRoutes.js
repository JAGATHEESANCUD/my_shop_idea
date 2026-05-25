const router = require("express").Router();
const Product = require("../models/Product");
const auth = require("../middleware/auth");

// Public: get products by store
router.get("/store/:storeId", async (req, res) => {
  try {
    const products = await Product.find({ storeId: req.params.storeId });
    // hide expiry for customer
    const safe = products.map((p) => {
      const obj = p.toObject();
      delete obj.expiryDate;
      return obj;
    });
    res.json(safe);
  } catch (err) {
    console.error("Error fetching store products:", err);
    res.status(500).json({ message: "Failed to fetch products" });
  }
});

// Shopkeeper: get own products (with expiry)
router.get("/mine", auth, async (req, res) => {
  try {
    const products = await Product.find({ storeId: req.shopkeeper.id }).sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    console.error("Error fetching own products:", err);
    res.status(500).json({ message: "Failed to fetch products" });
  }
});

// Expiring soon (within N days)
router.get("/expiring", auth, async (req, res) => {
  try {
    const days = parseInt(req.query.days || 7);
    const now = new Date();
    const future = new Date();
    future.setDate(now.getDate() + days);
    
    const products = await Product.find({
      storeId: req.shopkeeper.id,
      expiryDate: { $lte: future, $gte: new Date() },
    }).sort({ expiryDate: 1 });
    
    res.json(products);
  } catch (err) {
    console.error("Error fetching expiring products:", err);
    res.status(500).json({ message: "Failed to fetch expiring products" });
  }
});

// Dashboard stats
router.get("/stats", auth, async (req, res) => {
  try {
    const total = await Product.countDocuments({ storeId: req.shopkeeper.id });
    const sold = await Product.aggregate([
      { $match: { storeId: new require("mongoose").Types.ObjectId(req.shopkeeper.id) } },
      { $group: { _id: null, total: { $sum: "$sold" } } },
    ]);
    const future = new Date();
    future.setDate(future.getDate() + 7);
    const expiring = await Product.countDocuments({
      storeId: req.shopkeeper.id,
      expiryDate: { $lte: future, $gte: new Date() },
    });
    
    res.json({
      total,
      sold: sold[0]?.total || 0,
      expiring,
    });
  } catch (err) {
    console.error("Error fetching stats:", err);
    res.status(500).json({ message: "Failed to fetch stats" });
  }
});

// Add product
router.post("/", auth, async (req, res) => {
  try {
    if (!req.body.name || !req.body.price || !req.body.expiryDate) {
      return res.status(400).json({ 
        message: "Product name, price, and expiry date are required" 
      });
    }

    const product = await Product.create({
      ...req.body,
      storeId: req.shopkeeper.id,
    });
    res.status(201).json(product);
  } catch (err) {
    console.error("Error creating product:", err);
    if (err.message.includes("validation failed")) {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: "Failed to create product" });
  }
});

// Update product
router.put("/:id", auth, async (req, res) => {
  try {
    const product = await Product.findOneAndUpdate(
      { _id: req.params.id, storeId: req.shopkeeper.id },
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    
    res.json(product);
  } catch (err) {
    console.error("Error updating product:", err);
    if (err.message.includes("validation failed")) {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: "Failed to update product" });
  }
});

// Apply discount
router.put("/:id/discount", auth, async (req, res) => {
  try {
    const { discountPercent } = req.body;
    
    if (!discountPercent || discountPercent < 0 || discountPercent > 100) {
      return res.status(400).json({ message: "Invalid discount percent (0-100)" });
    }

    const product = await Product.findOne({ _id: req.params.id, storeId: req.shopkeeper.id });
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    product.discountedPrice = +(product.price - (product.price * discountPercent) / 100).toFixed(2);
    product.isDiscounted = true;
    await product.save();
    
    res.json(product);
  } catch (err) {
    console.error("Error applying discount:", err);
    res.status(500).json({ message: "Failed to apply discount" });
  }
});

// Remove discount
router.put("/:id/remove-discount", auth, async (req, res) => {
  try {
    const product = await Product.findOneAndUpdate(
      { _id: req.params.id, storeId: req.shopkeeper.id },
      { isDiscounted: false, discountedPrice: 0 },
      { new: true }
    );
    
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    
    res.json(product);
  } catch (err) {
    console.error("Error removing discount:", err);
    res.status(500).json({ message: "Failed to remove discount" });
  }
});

// Delete product
router.delete("/:id", auth, async (req, res) => {
  try {
    const product = await Product.findOneAndDelete(
      { _id: req.params.id, storeId: req.shopkeeper.id }
    );
    
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    
    res.json({ message: "Product deleted successfully" });
  } catch (err) {
    console.error("Error deleting product:", err);
    res.status(500).json({ message: "Failed to delete product" });
  }
});

module.exports = router;