const express = require('express');
const pool = require('../db');
const { authMiddleware, optionalAuth } = require('../middleware');

const router = express.Router();

// GET all spots
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { search, type, neighbourhood, wifi, quiet_level, price_range } = req.query;
    let query = 'SELECT * FROM spots WHERE 1=1';
    const params = [];

    if (search) {
      params.push(`%${search}%`);
      query += ` AND (name ILIKE $${params.length} OR neighbourhood ILIKE $${params.length} OR description ILIKE $${params.length})`;
    }
    if (type) { params.push(type); query += ` AND type = $${params.length}`; }
    if (neighbourhood) { params.push(neighbourhood); query += ` AND neighbourhood = $${params.length}`; }
    if (wifi === 'true') query += ` AND wifi = true`;
    if (quiet_level) { params.push(quiet_level); query += ` AND quiet_level = $${params.length}`; }
    if (price_range) { params.push(price_range); query += ` AND price_range = $${params.length}`; }

    query += ' ORDER BY avg_rating DESC';
    const result = await pool.query(query, params);

    // Check saved status if logged in
    if (req.user) {
      const saved = await pool.query(
        'SELECT spot_id FROM saved_spots WHERE user_id = $1',
        [req.user.id]
      );
      const savedIds = saved.rows.map(r => r.spot_id);
      return res.json(result.rows.map(s => ({
        ...s,
        is_saved: savedIds.includes(s.id)
      })));
    }

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch spots' });
  }
});

// GET single spot
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM spots WHERE id = $1', [req.params.id]);
    if (!result.rows.length)
      return res.status(404).json({ error: 'Spot not found' });

    const spot = result.rows[0];
    const reviews = await pool.query(
      `SELECT r.*, u.name as user_name
       FROM reviews r JOIN users u ON r.user_id = u.id
       WHERE r.spot_id = $1 ORDER BY r.created_at DESC`,
      [spot.id]
    );
    spot.reviews = reviews.rows;

    if (req.user) {
      const saved = await pool.query(
        'SELECT id FROM saved_spots WHERE user_id = $1 AND spot_id = $2',
        [req.user.id, spot.id]
      );
      spot.is_saved = saved.rows.length > 0;
    }

    res.json(spot);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch spot' });
  }
});

// POST create spot
router.post('/', authMiddleware, async (req, res) => {
  const { name, type, neighbourhood, address, description,
    wifi, power_outlets, food_available, quiet_level,
    price_range, opening_hours, image_url } = req.body;

  if (!name || !type || !neighbourhood)
    return res.status(400).json({ error: 'Name, type and neighbourhood are required' });

  try {
    const result = await pool.query(
      `INSERT INTO spots (user_id, name, type, neighbourhood, address, description,
        wifi, power_outlets, food_available, quiet_level, price_range, opening_hours, image_url)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING *`,
      [req.user.id, name, type, neighbourhood, address || '', description || '',
       wifi || false, power_outlets || false, food_available || false,
       quiet_level || 'moderate', price_range || 'free',
       opening_hours || '', image_url || '']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create spot' });
  }
});

// DELETE spot
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    await pool.query('DELETE FROM spots WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete spot' });
  }
});

module.exports = router;