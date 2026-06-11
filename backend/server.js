require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const spotsRoutes = require('./routes/spots');
const reviewsRoutes = require('./routes/reviews');
const savedRoutes = require('./routes/saved');
const aiRoutes = require('./routes/ai');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/spots', spotsRoutes);
app.use('/api/reviews', reviewsRoutes);
app.use('/api/saved', savedRoutes);
app.use('/api/ai', aiRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});