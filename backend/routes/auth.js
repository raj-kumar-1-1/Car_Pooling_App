const router = require("express").Router();
const db = require("../db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

router.post("/register", async (req, res) => {
  const {
    name,
    email,
    password,
    role,
    mobile,
    vehicle_name,
    vehicle_number,
    gender
  } = req.body;

  const hash = await bcrypt.hash(password, 10);

  db.query(
    `INSERT INTO users 
     (name, email, password, role, mobile, vehicle_name, vehicle_number, gender)
     VALUES (?,?,?,?,?,?,?,?)`,
    [
      name,
      email,
      hash,
      role,
      mobile || null,
      vehicle_name || null,
      vehicle_number || null,
      gender || null
    ],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ msg: "Registered successfully" });
    }
  );
});


router.post("/login", (req, res) => {
  const { email, password } = req.body;

  db.query(
    "SELECT * FROM users WHERE email=?",
    [email],
    async (err, rows) => {
      if (err) return res.status(500).json(err);
      if (!rows.length)
        return res.status(400).json({ msg: "User not found" });

      const user = rows[0];
      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch)
        return res.status(400).json({ msg: "Wrong password" });

      const token = jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
      );

      res.json({
        token,
        role: user.role,
        userId: user.id
      });
    }
  );
});

module.exports = router;
