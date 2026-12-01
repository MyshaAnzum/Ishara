require("dotenv").config();
require("./config/dns");

console.log("MongoDB URI loaded:", !!process.env.MONGO_URI);

const express = require("express");
const cors = require("cors");
const http = require("http");
const mongoose = require("mongoose");

const { Server } = require("socket.io");

const auth = require("./routes/auth");
const classes = require("./routes/classes");
const quiz = require("./routes/quiz");
const game = require("./routes/game");

const { initBattle } = require("./sockets/battle");

const app = express();

app.use(cors());
app.use(express.json({ limit: "5mb" }));

// Health Check
app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

// Module 1 Routes
app.use("/api/signs", require("./routes/signs"));
app.use("/api/samples", require("./routes/samples"));
app.use("/api/sentences", require("./routes/sentences"));
app.use("/api/tts", require("./routes/tts"));

// Module 2 Routes
app.use("/api/progress", require("./routes/progress"));

// Module 3 Routes
app.use("/api/auth", auth);
app.use("/api/classes", classes);
app.use("/api/quiz", quiz);
app.use("/api/game", game);

// HTTP Server
const server = http.createServer(app);

// Socket.IO
const io = new Server(server, {
  cors: {
    origin: "*"
  }
});

initBattle(io);

// Error Handler
app.use((err, req, res, next) => {
  console.error(err);

  res.status(500).json({
    message: err.message
  });
});

// MongoDB Connection
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");

    server.listen(PORT, () => {
      console.log(
        `Server running on http://localhost:${PORT}`
      );
    });
  })
  .catch((err) => {
    console.error(
      "MongoDB connection error:",
      err.message
    );

    process.exit(1);
  });