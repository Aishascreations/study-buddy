const express = require('express');
const pool = require('../db');
const { authMiddleware } = require('../middleware');

const router = express.Router();

// POST add review
router.post('/', authMiddleware, async (req, res) => {
  const { spot_id, rating, comment } = req.body;
  if (!spot_id || !rating)
    return res.status(400).json({ error: 'Spot and rating are required' });
  try {
    const result = await pool.query(
      `INSERT INTO reviews (user_id, spot_id, rating, comment)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, spot_id)
       DO UPDATE SET rating = $3, comment = $4
       RETURNING *`,
      [req.user.id, spot_id, rating, comment || '']
    );

    // Update spot avg rating
    await pool.query(
      `UPDATE spots SET
        avg_rating = (SELECT AVG(rating) FROM reviews WHERE spot_id = $1),
        review_count = (SELECT COUNT(*) FROM reviews WHERE spot_id = $1)
       WHERE id = $1`,
      [spot_id]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to add review' });
  }
});

// DELETE review
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const review = await pool.query(
      'SELECT * FROM reviews WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    if (!review.rows.length)
      return res.status(404).json({ error: 'Review not found' });

    const spotId = review.rows[0].spot_id;
    await pool.query('DELETE FROM reviews WHERE id = $1', [req.params.id]);

    await pool.query(
      `UPDATE spots SET
        avg_rating = COALESCE((SELECT AVG(rating) FROM reviews WHERE spot_id = $1), 0),
        review_count = (SELECT COUNT(*) FROM reviews WHERE spot_id = $1)
       WHERE id = $1`,
      [spotId]
    );

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete review' });
  }
});

module.exports = router;