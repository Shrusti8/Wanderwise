# WanderWise  — Content-Based Travel Recommender

A personalized travel destination recommender using **real content-based filtering**:
every destination and every user's preferences are represented as numeric feature
vectors, and **cosine similarity** ranks destinations by how closely they match.

This is a v2 rebuild of a simpler rule-based version. Key upgrades over v1:


## Stack
Node.js, Express, MySQL (`mysql2`), vanilla HTML/CSS/JS, `dotenv`, `cors`.

## Setup

1. Install dependencies:
   ```
   npm install
   ```
2. Create the database:
   ```
   mysql -u root -p < database/attractions.sql
   ```
3. Copy `.env.example` to `.env` and fill in your real MySQL credentials:
   ```
   cp .env.example .env
   ```
4. Run it:
   ```
   npm start
   ```
5. Open `http://localhost:3000`

## How the matching works

Each destination in the database is stored as 5 numbers:
`[budget, duration, crowd_level, adventure_level, relaxation_level]`

The user's slider inputs on the frontend form the exact same shape of vector.
The server computes **cosine similarity** between the user's vector and every
destination's vector:

```
similarity = (A · B) / (|A| × |B|)
```

This measures the *angle* between the two vectors rather than raw distance —
so it's about how similar the overall *pattern* of preferences is, not just
whether individual numbers happen to be close. The result is a value between
0 and 1, converted to a percentage "match score," and the top 3 highest-scoring
destinations are returned.

## API

- `GET /places` — returns the raw attractions table (for debugging/admin use).
- `POST /recommend` — body: `{ budget, duration, crowd_level, adventure_level, relaxation_level }`,
  returns the top 3 destinations ranked by cosine similarity score.

## Possible next steps
- Let users save past searches (would need a `users` table + auth)
- Learn feature weights from click behavior instead of treating all 5 dimensions equally
- Add pagination / server-side filtering (e.g. `WHERE category = ?`) for a larger dataset
