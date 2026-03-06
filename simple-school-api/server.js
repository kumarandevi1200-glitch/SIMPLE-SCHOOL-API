const express = require("express");
const mysql = require("mysql2");

const app = express();
app.use(express.json());

// ── Database connection ──────────────────────────────────────────
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "your_password",   // 👈 change this
  database: "school_db",
});

db.connect((err) => {
  if (err) {
    console.log("❌ Database connection failed:", err.message);
  } else {
    console.log("✅ Database connected!");
  }
});

// ── Helper: calculate distance between 2 coordinates (in km) ────
function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// ── POST /addSchool ──────────────────────────────────────────────
app.post("/addSchool", (req, res) => {
  const { name, address, latitude, longitude } = req.body;

  // Validation
  if (!name || !address || latitude == null || longitude == null) {
    return res.status(400).json({ error: "All fields are required: name, address, latitude, longitude" });
  }
  if (isNaN(latitude) || isNaN(longitude)) {
    return res.status(400).json({ error: "Latitude and longitude must be numbers" });
  }

  const sql = "INSERT INTO schools (name, address, latitude, longitude) VALUES (?, ?, ?, ?)";
  db.query(sql, [name, address, latitude, longitude], (err, result) => {
    if (err) {
      return res.status(500).json({ error: "Failed to add school", details: err.message });
    }
    res.status(201).json({
      message: "School added successfully!",
      id: result.insertId,
      name,
      address,
      latitude,
      longitude,
    });
  });
});

// ── GET /listSchools ─────────────────────────────────────────────
app.get("/listSchools", (req, res) => {
  const { latitude, longitude } = req.query;

  // Validation
  if (!latitude || !longitude) {
    return res.status(400).json({ error: "Please provide latitude and longitude as query params" });
  }
  if (isNaN(latitude) || isNaN(longitude)) {
    return res.status(400).json({ error: "Latitude and longitude must be numbers" });
  }

  db.query("SELECT * FROM schools", (err, schools) => {
    if (err) {
      return res.status(500).json({ error: "Failed to fetch schools", details: err.message });
    }

    // Add distance to each school, then sort nearest first
    const sorted = schools
      .map((school) => ({
        ...school,
        distance_km: parseFloat(
          getDistance(+latitude, +longitude, school.latitude, school.longitude).toFixed(2)
        ),
      }))
      .sort((a, b) => a.distance_km - b.distance_km);

    res.json({ count: sorted.length, schools: sorted });
  });
});

// ── Start server ─────────────────────────────────────────────────
app.listen(3000, () => {
  console.log("🚀 Server running at http://localhost:3000");
});
