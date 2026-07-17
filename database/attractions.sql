-- WanderWise v2 schema
-- Every destination is a "feature vector":
-- budget (1=Low, 2=Medium, 3=High), duration (days needed),
-- crowd_level, adventure_level, relaxation_level (all 1-5)
-- These 5 numbers together are what cosine similarity compares
-- against the user's preference vector.

CREATE DATABASE IF NOT EXISTS tourist_recommender;
USE tourist_recommender;

DROP TABLE IF EXISTS attractions;

CREATE TABLE attractions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  category VARCHAR(50) NOT NULL,
  budget INT NOT NULL,          -- 1=Low, 2=Medium, 3=High
  duration INT NOT NULL,        -- recommended days
  crowd_level INT NOT NULL,     -- 1=quiet, 5=very crowded
  adventure_level INT NOT NULL, -- 1=chill, 5=very adventurous
  relaxation_level INT NOT NULL,-- 1=active, 5=very relaxing
  description TEXT
);

INSERT INTO attractions
  (name, category, budget, duration, crowd_level, adventure_level, relaxation_level, description)
VALUES
  ('Goa', 'Beach', 2, 3, 4, 3, 4, 'Popular beach destination with nightlife, water sports, and relaxed coastal vibes.'),
  ('Hampi', 'Historical', 1, 2, 2, 2, 2, 'UNESCO World Heritage site with ancient temple ruins and boulder landscapes.'),
  ('Coorg', 'Nature', 2, 3, 2, 3, 4, 'Hill station known for coffee plantations, waterfalls, and misty forests.'),
  ('Gokarna', 'Beach', 1, 2, 2, 3, 3, 'Quieter alternative to Goa, popular for trekking between secluded beaches.'),
  ('Bandipur National Park', 'Wildlife', 2, 2, 2, 4, 2, 'Tiger reserve offering jeep safaris and dense forest trails.'),
  ('Mysore Palace', 'Historical', 2, 1, 4, 1, 2, 'Iconic royal palace known for architecture and evening illumination.'),
  ('Chikmagalur', 'Nature', 2, 3, 2, 4, 3, 'Coffee country with trekking trails, peaks, and cool weather.'),
  ('Kabini', 'Wildlife', 3, 2, 2, 3, 4, 'Luxury wildlife resorts near a river backwater, known for elephant sightings.'),
  ('Bengaluru City Tour', 'Urban', 2, 1, 5, 1, 1, 'Gardens, tech parks, breweries, and a fast-paced city experience.'),
  ('Kudremukh', 'Nature', 1, 2, 1, 5, 2, 'Remote trekking destination through grassy hills, for serious adventure seekers.');
