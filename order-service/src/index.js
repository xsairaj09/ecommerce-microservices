const express = require('express');
const app = express();
require('dotenv').config();

app.use(express.json());

const orderRoutes = require('./routes');
app.use('/api/orders', orderRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'order-service is running' });
});

const PORT = process.env.PORT || 3003;
app.listen(PORT, () => {
  console.log(`Order service running on port ${PORT}`);
});