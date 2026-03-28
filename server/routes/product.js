const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { protect } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');

// Configure multer for image upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

// Get all products
router.get('/', productController.getProducts);

// Get single product
router.get('/:id', productController.getProductById);

// Create product (protected, seller only)
router.post('/', protect, upload.array('images', 5), productController.createProduct);

// Update product (protected, seller only)
router.put('/:id', protect, upload.array('images', 5), productController.updateProduct);

// Delete product (protected, seller only)
router.delete('/:id', protect, productController.deleteProduct);

module.exports = router;