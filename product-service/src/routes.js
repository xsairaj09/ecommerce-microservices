const express = require('express');
const router = express.Router();
const { getAllProducts, getProduct, createProduct, updateStock } = require('./controller');

router.get('/', getAllProducts);
router.get('/:id', getProduct);
router.post('/', createProduct);
router.patch('/:id/stock', updateStock);

module.exports = router;