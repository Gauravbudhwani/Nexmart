const Product = require('../models/Product');
const path = require('path');

// Get all products with filters
exports.getProducts = async (req, res) => {
  try {
    const { category, minPrice, maxPrice, search, sort } = req.query;
    let query = {};

    if (category) {
      query.category = category;
    }
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    if (minPrice !== undefined || maxPrice !== undefined) {
      query.price = {};
      if (minPrice !== undefined) query.price.$gte = Number(minPrice);
      if (maxPrice !== undefined) query.price.$lte = Number(maxPrice);
    }

    let sortOption = {};
    if (sort === 'priceLowHigh') {
      sortOption = { price: 1 };
    } else if (sort === 'priceHighLow') {
      sortOption = { price: -1 };
    } else if (sort === 'ratingHighLow') {
      // We would need to populate ratings and average, but for simplicity we'll skip for now
      sortOption = { createdAt: -1 };
    } else {
      sortOption = { createdAt: -1 };
    }

    const products = await Product.find(query).sort(sortOption);
    res.json(products);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// Get product by ID
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ msg: 'Product not found' });
    }
    res.json(product);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// Create product (seller only)
exports.createProduct = async (req, res) => {
  try {
    const { title, description, price, category, stock } = req.body;
    const images = req.files.map(file => file.path);

    const product = new Product({
      title,
      description,
      price,
      images,
      category,
      stock,
      sellerId: req.user.id
    });

    await product.save();
    res.json(product);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// Update product (seller only)
exports.updateProduct = async (req, res) => {
  try {
    let product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ msg: 'Product not found' });
    }

    // Check if the product belongs to the seller
    if (product.sellerId.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized' });
    }

    const { title, description, price, category, stock } = req.body;
    let images = product.images; // keep existing images

    if (req.files && req.files.length > 0) {
      images = req.files.map(file => file.path);
    }

    product = await Product.findByIdAndUpdate(
      req.params.id,
      {
        title: title || product.title,
        description: description || product.description,
        price: price || product.price,
        images,
        category: category || product.category,
        stock: stock || product.stock
      },
      { new: true }
    );

    res.json(product);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// Delete product (seller only)
exports.deleteProduct = async (req, res) => {
  try {
    let product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ msg: 'Product not found' });
    }

    // Check if the product belongs to the seller
    if (product.sellerId.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized' });
    }

    await product.remove();
    res.json({ msg: 'Product removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};