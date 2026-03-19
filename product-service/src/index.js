const express = require('express');
const app = express();
require('dotenv').config();

app.use(express.json());

const productRoutes = require('./routes');
app.use('/api/products', productRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'product-service is running' });
});

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
  console.log(`Product service running on port ${PORT}`);
});

