const express = require('express');
const pool = require('../db');
const { authMiddleware } = require('../middleware');

const router = express.Router();

// GET saved spots
router.get('/', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT s.*, ss.created_at as saved_at
       FROM spots s JOIN saved_spots ss ON s.id = ss.spot_id
       WHERE ss.user_id = $1 ORDER BY ss.created_at DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch saved spots' });
  }
});

// POST save spot
router.post('/', authMiddleware, async (req, res) => {
  const { spot_id } = req.body;
  if (!spot_id) return res.status(400).json({ error: 'Spot ID required' });
  try {
    await pool.query(
      'INSERT INTO saved_spots (user_id, spot_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [req.user.id, spot_id]
    );
    res.status(201).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save spot' });
  }
});

// DELETE unsave spot
router.delete('/:spotId', authMiddleware, async (req, res) => {
  try {
    await pool.query(
      'DELETE FROM saved_spots WHERE user_id = $1 AND spot_id = $2',
      [req.user.id, req.params.spotId]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to unsave spot' });
  }
});

module.exports = router;