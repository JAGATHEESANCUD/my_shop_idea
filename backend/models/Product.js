const mongoose = require("mongoose");

const ProductSchema = new mongoose.Schema(
  {
    name: { 
      type: String, 
      required: [true, "Product name is required"],
      trim: true,
      minlength: [2, "Product name must be at least 2 characters"]
    },
    category: { 
      type: String, 
      default: "General",
      trim: true 
    },
    price: { 
      type: Number, 
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"]
    },
    discountedPrice: { 
      type: Number, 
      default: 0,
      min: [0, "Discounted price cannot be negative"]
    },
    stock: { 
      type: Number, 
      default: 0,
      min: [0, "Stock cannot be negative"]
    },
    expiryDate: { 
      type: Date, 
      required: [true, "Expiry date is required"],
      validate: {
        validator: (value) => value > new Date(),
        message: "Expiry date must be in the future"
      }
    },
    barcode: { 
      type: String, 
      default: "",
      trim: true,
      sparse: true
    },
    storeId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "Shopkeeper", 
      required: [true, "Store ID is required"]
    },
    isDiscounted: { 
      type: Boolean, 
      default: false 
    },
    sold: { 
      type: Number, 
      default: 0,
      min: [0, "Sold count cannot be negative"]
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", ProductSchema);