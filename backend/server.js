
const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
require("dotenv").config();

const app = express();
app.use(cors({ origin: "*" }));
app.use(express.json());
const server = http.createServer(app);

const io = new Server(server, { cors: { origin: "*" } });
io.on("connection", socket => {
  console.log("Socket connected");
});

app.set("io", io);   // 👈 THIS LINE IS IMPORTANT
app.use("/api/auth", require("./routes/auth"));
app.use("/api/rides", require("./routes/rides"));
app.use("/api/bookings", require("./routes/bookings"));

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log("Backend running on 5000"));
