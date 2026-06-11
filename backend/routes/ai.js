const express = require('express');
const pool = require('../db');
const { authMiddleware, optionalAuth } = require('../middleware');

const router = express.Router();

router.post('/recommend', authMiddleware, async (req, res) => {
  const { preferences } = req.body;
  if (!preferences)
    return res.status(400).json({ error: 'Preferences are required' });

  try {
    const spots = await pool.query('SELECT * FROM spots ORDER BY avg_rating DESC');
    const spotList = spots.rows.map(s =>
      `- ${s.name} (${s.type}, ${s.neighbourhood}): wifi=${s.wifi}, quiet=${s.quiet_level}, price=${s.price_range}, food=${s.food_available}, rating=${s.avg_rating}`
    ).join('\n');

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1024,
        messages: [{
          role: 'user',
          content: `You are Istanbul Study Buddy, a helpful assistant that recommends study spots in Istanbul.

Here are the available study spots:
${spotList}

Student preferences: ${preferences}

Recommend the top 3 most suitable spots based on their preferences. For each spot respond in this exact JSON format:
{
  "recommendations": [
    {
      "name": "Spot Name",
      "reason": "Why this spot matches their preferences in 1-2 sentences",
      "tip": "A practical tip for studying there"
    }
  ]
}
Respond with only the JSON, no other text.`
        }]
      }),
    });

    const data = await response.json();
    const parsed = JSON.parse(data.content[0].text);
    res.json(parsed);
  } catch (err) {
    res.status(500).json({ error: 'AI recommendation failed' });
  }
});

router.post('/summarize/:spotId', optionalAuth, async (req, res) => {
  try {
    const reviews = await pool.query(
      'SELECT rating, comment FROM reviews WHERE spot_id = $1',
      [req.params.spotId]
    );

    if (!reviews.rows.length)
      return res.json({ summary: 'No reviews yet for this spot.' });

    const reviewText = reviews.rows
      .map(r => `Rating: ${r.rating}/5 — ${r.comment}`)
      .join('\n');

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 256,
        messages: [{
          role: 'user',
          content: `Summarize these study spot reviews in 2-3 sentences. Be honest about both positives and negatives:
${reviewText}
Just write the summary, no intro text.`
        }]
      }),
    });

    const data = await response.json();
    res.json({ summary: data.content[0].text });
  } catch (err) {
    res.status(500).json({ error: 'Summary failed' });
  }
});

module.exports = router;