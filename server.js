require("dotenv").config();
const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// Connection POOL instead of a single connection: handles multiple
// concurrent requests safely and automatically reconnects dropped
// connections, unlike a single mysql.createConnection().
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
});

// Cosine similarity between two equal-length numeric vectors.
// Returns a value from -1 to 1 (in our case effectively 0 to 1,
// since all our feature values are positive). 1 = perfect match.
function cosineSimilarity(a, b) {
  const dot = a.reduce((sum, val, i) => sum + val * b[i], 0);
  const magA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
  const magB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
  if (magA === 0 || magB === 0) return 0;
  return dot / (magA * magB);
}

// Simple health-check route, unchanged in spirit from v1: still lets
// you fetch the raw table if needed (e.g. for an admin view).
app.get("/places", (req, res) => {
  pool.query("SELECT * FROM attractions", (err, result) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(result);
  });
});

// The real v2 endpoint: takes the user's preference vector,
// computes similarity server-side against every destination,
// and returns only the top 3 - no scoring logic in the browser.
app.post("/recommend", (req, res) => {
  const { budget, duration, crowd_level, adventure_level, relaxation_level } = req.body;

  const requiredFields = { budget, duration, crowd_level, adventure_level, relaxation_level };
  for (const [key, value] of Object.entries(requiredFields)) {
    if (value === undefined || value === null || Number.isNaN(Number(value))) {
      res.status(400).json({ error: `Missing or invalid field: ${key}` });
      return;
    }
  }

  const userVector = [
    Number(budget),
    Number(duration),
    Number(crowd_level),
    Number(adventure_level),
    Number(relaxation_level),
  ];

  pool.query("SELECT * FROM attractions", (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    const scored = rows.map((place) => {
      const placeVector = [
        place.budget,
        place.duration,
        place.crowd_level,
        place.adventure_level,
        place.relaxation_level,
      ];
      const similarity = cosineSimilarity(userVector, placeVector);
      return { ...place, score: Math.round(similarity * 100) };
    });

    scored.sort((a, b) => b.score - a.score);
    const top3 = scored.slice(0, 3);

    res.json(top3);
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
