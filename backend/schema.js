require('dotenv').config();
const pool = require('./db');

async function createTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS spots (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id) ON DELETE SET NULL,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      neighbourhood TEXT NOT NULL,
      address TEXT DEFAULT '',
      description TEXT DEFAULT '',
      wifi BOOLEAN DEFAULT false,
      power_outlets BOOLEAN DEFAULT false,
      food_available BOOLEAN DEFAULT false,
      quiet_level TEXT DEFAULT 'moderate',
      price_range TEXT DEFAULT 'free',
      opening_hours TEXT DEFAULT '',
      image_url TEXT DEFAULT '',
      avg_rating NUMERIC(3,2) DEFAULT 0,
      review_count INTEGER DEFAULT 0,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      spot_id UUID REFERENCES spots(id) ON DELETE CASCADE,
      rating INTEGER CHECK (rating >= 1 AND rating <= 5),
      comment TEXT DEFAULT '',
      created_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(user_id, spot_id)
    );

    CREATE TABLE IF NOT EXISTS saved_spots (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      spot_id UUID REFERENCES spots(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(user_id, spot_id)
    );
  `);

  // Seed some Istanbul study spots
  const existing = await pool.query('SELECT COUNT(*) FROM spots');
  if (parseInt(existing.rows[0].count) === 0) {
    await pool.query(`
      INSERT INTO spots (name, type, neighbourhood, address, description, wifi, power_outlets, food_available, quiet_level, price_range, opening_hours, avg_rating, review_count) VALUES
      ('Beyazıt State Library', 'library', 'Beyazıt', 'Beyazıt, Fatih', 'One of Istanbul''s oldest and most beautiful libraries. Perfect for serious studying.', true, true, false, 'very quiet', 'free', '09:00 - 21:00', 4.8, 124),
      ('Starbucks Taksim', 'cafe', 'Taksim', 'İstiklal Caddesi, Beyoğlu', 'Busy but reliable wifi and plenty of seating. Good for group study.', true, true, true, 'moderate', 'paid', '07:00 - 23:00', 3.9, 89),
      ('Istanbul University Library', 'library', 'Beyazıt', 'Beyazıt, Fatih', 'Large university library open to students. Very quiet and well equipped.', true, true, false, 'very quiet', 'free', '08:00 - 22:00', 4.6, 203),
      ('Mandabatmaz Coffee', 'cafe', 'Galata', 'Olivia Geçidi, Beyoğlu', 'Cozy small cafe with great coffee. Quiet atmosphere ideal for focused work.', true, false, true, 'quiet', 'paid', '08:00 - 20:00', 4.7, 67),
      ('Çalışma Kafesi Kadıköy', 'coworking', 'Kadıköy', 'Moda, Kadıköy', 'Dedicated study cafe with fast wifi, standing desks, and printer access.', true, true, true, 'quiet', 'paid', '08:00 - 22:00', 4.5, 145),
      ('Millet Library', 'library', 'Fatih', 'Fatih, Istanbul', 'Modern public library with great facilities and comfortable seating.', true, true, false, 'very quiet', 'free', '09:00 - 20:00', 4.4, 98),
      ('Gloria Jeans Nişantaşı', 'cafe', 'Nişantaşı', 'Nişantaşı, Şişli', 'Spacious cafe in upscale neighbourhood. Reliable wifi and comfortable chairs.', true, true, true, 'moderate', 'paid', '07:30 - 22:00', 3.8, 54),
      ('Boğaziçi University Library', 'library', 'Bebek', 'Bebek, Beşiktaş', 'Beautiful campus library with amazing Bosphorus views. Students only.', true, true, false, 'very quiet', 'free', '08:00 - 23:00', 4.9, 312)
    `);
    console.log('Seeded study spots');
  }

  console.log('Tables ready');
  process.exit(0);
}

createTables().catch(err => {
  console.error('Schema error:', err);
  process.exit(1);
});