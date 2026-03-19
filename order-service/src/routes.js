const express = require('express');
const router = express.Router();
const { createOrder, getOrder, getUserOrders } = require('./controller');

router.post('/', createOrder);
router.get('/:id', getOrder);
router.get('/user/:userId', getUserOrders);

module.exports = router;