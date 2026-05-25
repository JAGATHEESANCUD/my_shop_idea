const mongoose = require("mongoose");

const ShopkeeperSchema = new mongoose.Schema(
  {
    username: { 
      type: String, 
      required: [true, "Username is required"],
      unique: true,
      trim: true,
      minlength: [3, "Username must be at least 3 characters"],
      lowercase: true
    },
    password: { 
      type: String, 
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"]
    },
    shopName: { 
      type: String, 
      required: [true, "Shop name is required"],
      trim: true,
      minlength: [2, "Shop name must be at least 2 characters"]
    },
    location: { 
      type: String, 
      required: [true, "Location is required"],
      trim: true
    },
    // Geo coordinates of the shop (used to calculate dynamic distance to the customer)
    latitude: {
      type: Number,
      min: -90,
      max: 90,
      default: null
    },
    longitude: {
      type: Number,
      min: -180,
      max: 180,
      default: null
    },
    // Kept for backward compatibility (old static label like "1.2 km").
    // Prefer the dynamic distance calculated from latitude/longitude.
    distance: { 
      type: String, 
      default: "" 
    },
    email: {
      type: String,
      match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, "Please provide a valid email"],
      sparse: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Shopkeeper", ShopkeeperSchema);