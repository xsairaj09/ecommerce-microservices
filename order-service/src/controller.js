const pool = require('./db');
const axios = require('axios');
const { sendOrderEvent } = require('./sqsClient');

const createOrder = async (req, res) => {
  try {
    const { user_id, product_id, quantity } = req.body;

    // check product exists and has stock
    const productRes = await axios.get(
      `${process.env.PRODUCT_SERVICE_URL}/api/products/${product_id}`
    );
    const product = productRes.data.product;

    if (!product) return res.status(404).json({ error: 'Product not found' });
    if (product.stock < quantity)
      return res.status(400).json({ error: 'Insufficient stock' });

    const total_amount = product.price * quantity;

    // create order in DB
    const result = await pool.query(
      'INSERT INTO orders (user_id, product_id, quantity, total_amount, status) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [user_id, product_id, quantity, total_amount, 'pending']
    );
    const order = result.rows[0];

    // update product stock
    await axios.patch(
      `${process.env.PRODUCT_SERVICE_URL}/api/products/${product_id}/stock`,
      { stock: product.stock - quantity }
    );

    // send event to SQS
    await sendOrderEvent(order);

    res.status(201).json({ order });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getOrder = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM orders WHERE id = $1',
      [req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: 'Order not found' });
    res.json({ order: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getUserOrders = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM orders WHERE user_id = $1',
      [req.params.userId]
    );
    res.json({ orders: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { createOrder, getOrder, getUserOrders };