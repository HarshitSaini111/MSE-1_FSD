const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();
app.use(express.json());


// ================= MongoDB Connection =================

mongoose.connect(process.env.MONGO_URI)
.then(() => {
  console.log("Connected to MongoDB");
})
.catch((err) => {
  console.log("MongoDB Connection Error:", err);
});


// ================= Product Schema =================

const productSchema = new mongoose.Schema({

  productName: {
    type: String,
    required: true
  },

  productCode: {
    type: String,
    required: true,
    unique: true
  },

  category: {
    type: String,
    enum: ["Electronics", "Clothing", "Food", "Furniture"]
  },

  supplierName: {
    type: String,
    required: true
  },

  quantityInStock: {
    type: Number,
    required: true,
    min: 0
  },

  reorderLevel: {
    type: Number,
    required: true,
    min: 1
  },

  unitPrice: {
    type: Number,
    required: true,
    min: 1
  },

  manufactureDate: {
    type: Date
  },

  productType: {
    type: String,
    enum: ["Perishable", "Non-Perishable"]
  },

  status: {
    type: String,
    enum: ["Available", "Out of Stock"],
    default: "Available"
  }

});

const Product = mongoose.model("Product", productSchema);


// ================= CRUD APIs =================


// CREATE Product
app.post("/products", async (req, res) => {

  try {

    const product = new Product(req.body);

    await product.save();

    res.status(201).json(product);

  } catch (err) {

    res.status(400).json({ error: err.message });

  }

});


// GET All Products
app.get("/products", async (req, res) => {

  try {

    const products = await Product.find();

    res.status(200).json(products);

  } catch (err) {

    res.status(500).json({ error: err.message });

  }

});


// SEARCH Product by Name
app.get("/products/search", async (req, res) => {

  try {

    const { name } = req.query;

    const products = await Product.find({
      productName: { $regex: name, $options: "i" }
    });

    res.status(200).json(products);

  } catch (err) {

    res.status(500).json({ error: err.message });

  }

});


// FILTER Product by Category
app.get("/products/category", async (req, res) => {

  try {

    const { cat } = req.query;

    const products = await Product.find({ category: cat });

    res.status(200).json(products);

  } catch (err) {

    res.status(500).json({ error: err.message });

  }

});


// GET Product By ID
app.get("/products/:id", async (req, res) => {

  try {

    const product = await Product.findById(req.params.id);

    if (!product) {

      return res.status(404).json({
        message: "Product not found"
      });

    }

    res.status(200).json(product);

  } catch (err) {

    res.status(500).json({ error: err.message });

  }

});


// UPDATE Product
app.put("/products/:id", async (req, res) => {

  try {

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!product) {

      return res.status(404).json({
        message: "Product not found"
      });

    }

    res.status(200).json(product);

  } catch (err) {

    res.status(500).json({ error: err.message });

  }

});


// DELETE Product
app.delete("/products/:id", async (req, res) => {

  try {

    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {

      return res.status(404).json({
        message: "Product not found"
      });

    }

    res.status(200).json({
      message: "Product deleted successfully"
    });

  } catch (err) {

    res.status(500).json({ error: err.message });

  }

});


// ================= Error Handling Middleware =================

app.use((err, req, res, next) => {

  console.error(err.stack);

  res.status(500).json({
    message: "Server Error",
    error: err.message
  });

});


// ================= Start Server =================

app.listen(process.env.PORT, () => {

  console.log(`Server running on port ${process.env.PORT}`);

});