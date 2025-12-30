const router = require("express").Router();
const db = require("../db");
const auth = require("../middleware/auth");

/**
 * Driver offers a ride
 */
router.post("/", auth("DRIVER"), (req, res) => {
  const {
    origin,
    destination,
    pickup_lat,
    pickup_lng,
    ride_date,
    ride_time,
    seats_available,
    price
  } = req.body;

  db.query(
    `INSERT INTO rides 
     (driver_id, origin, destination, pickup_lat, pickup_lng,
      ride_date, ride_time, seats_available, price)
     VALUES (?,?,?,?,?,?,?,?,?)`,
    [
      req.user.id,
      origin,
      destination,
      pickup_lat,
      pickup_lng,
      ride_date,
      ride_time,
      seats_available,
      price
    ],
    err => {
      if (err) return res.status(500).json(err);
      res.json({ msg: "Ride created successfully" });
    }
  );
});

/**
 * Rider searches rides (basic)
 */
router.get("/", (req, res) => {
  const { origin, destination } = req.query;

  db.query(
    `SELECT r.*, u.name AS driver_name, u.mobile AS driver_mobile, u.vehicle_number
     FROM rides r
     JOIN users u ON r.driver_id = u.id
     WHERE r.origin LIKE ? AND r.destination LIKE ? AND r.status='ACTIVE'`,
    [`%${origin}%`, `%${destination}%`],
    (err, rows) => {
      if (err) return res.status(500).json(err);
      res.json(rows);
    }
  );
});


module.exports = router;
