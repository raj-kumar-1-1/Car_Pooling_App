const router = require("express").Router();
const db = require("../db");
const auth = require("../middleware/auth");



router.get("/rider", auth("RIDER"), (req, res) => {
  db.query(
    `SELECT 
        b.id AS booking_id,
        b.status,
        r.origin,
        r.destination,
        r.ride_date,
        r.ride_time,

        u.name AS driver_name,
        u.mobile AS driver_mobile,
        u.vehicle_number

     FROM bookings b
     JOIN rides r ON b.ride_id = r.id
     JOIN users u ON r.driver_id = u.id
     WHERE b.rider_id = ?`,
    [req.user.id],
    (err, rows) => {
      if (err) return res.status(500).json(err);
      res.json(rows);
    }
  );
});



/**
 * Driver accepts or rejects booking
 */
router.put("/:id/status", auth("DRIVER"), (req, res) => {
  const { status } = req.body; // ACCEPTED or REJECTED

  db.query(
    "UPDATE bookings SET status=? WHERE id=?",
    [status, req.params.id],
    err => {
      if (err) return res.status(500).json(err);

      // 🔔 real-time notify later (socket)
      const io = req.app.get("io");
      io.emit("booking_status_updated", {
        bookingId: req.params.id,
        status
      });

      res.json({ msg: "Booking updated" });
    }
  );
});


/**
 * Driver views booking requests for his rides
 */
router.get("/driver", auth("DRIVER"), (req, res) => {
  db.query(
    `SELECT b.id AS booking_id, b.status,
            u.name AS rider_name,
            r.origin, r.destination, r.ride_date, r.ride_time
     FROM bookings b
     JOIN rides r ON b.ride_id = r.id
     JOIN users u ON b.rider_id = u.id
     WHERE r.driver_id = ?`,
    [req.user.id],
    (err, rows) => {
      if (err) return res.status(500).json(err);
      res.json(rows);
    }
  );
});


/**
 * Rider books a seat (TRANSACTION + LOCK)
 */


router.post("/:rideId", auth("RIDER"), (req, res) => {
  db.beginTransaction(err => {
    if (err) return res.status(500).json(err);

    db.query(
      "SELECT seats_available FROM rides WHERE id=? FOR UPDATE",
      [req.params.rideId],
      (err, rows) => {
        if (err || rows.length === 0) {
          return db.rollback(() =>
            res.status(400).json({ msg: "Ride not found" })
          );
        }

        if (rows[0].seats_available <= 0) {
          return db.rollback(() =>
            res.status(400).json({ msg: "No seats left" })
          );
        }

        db.query(
          "UPDATE rides SET seats_available = seats_available - 1 WHERE id=?",
          [req.params.rideId],
          err => {
            if (err)
              return db.rollback(() =>
                res.status(500).json(err)
              );

            db.query(
              "INSERT INTO bookings (ride_id, rider_id) VALUES (?,?)",
              [req.params.rideId, req.user.id],
              err => {
                if (err)
                  return db.rollback(() =>
                    res.status(500).json(err)
                  );

                db.commit(() =>
                  res.json({ msg: "Seat booked successfully" })
                );
              }
            );
          }
        );
      }
    );
  });
});

/**
 * Driver accepts / rejects booking
 */
router.post("/respond/:id", auth("DRIVER"), (req, res) => {
  const io = req.app.get("io");
  const { status } = req.body; // ACCEPTED or CANCELLED

  db.query(
    "UPDATE bookings SET status=? WHERE id=?",
    [status, req.params.id],
    err => {
      if (err) return res.status(500).json(err);

      // 🔔 SOCKET EVENT
      io.emit("booking_status_updated", {
        bookingId: req.params.id,
        status
      });

      res.json({ msg: "Booking status updated" });
    }
  );
});

module.exports = router;
