const jwt = require("jsonwebtoken");

const { Question } = require("../models");
const { awardXP } = require("../services/xp");

let waiting = null;

const rooms = {};

function initBattle(io) {

  // Socket Authentication
  io.use((socket, next) => {
    try {
      socket.user = jwt.verify(
        socket.handshake.auth.token,
        process.env.JWT_SECRET
      );

      next();

    } catch {
      next(new Error("Unauthorized"));
    }
  });


  io.on("connection", (socket) => {

    // Find Battle Opponent
    socket.on("battle:find", async () => {
      try {
        if (!waiting || waiting.id === socket.id) {
          waiting = socket;
          return;
        }

        const p1 = waiting;
        const p2 = socket;

        waiting = null;

        const roomId = `battle_${p1.id}_${p2.id}`;

        p1.join(roomId);
        p2.join(roomId);

        const questions = await Question.find({
          type: "CAMERA"
        }).limit(5);

        rooms[roomId] = {
          players: [p1.user.id, p2.user.id],
          questions,
          scores: {
            [p1.user.id]: 0,
            [p2.user.id]: 0
          },
          done: new Set()
        };

        io.to(roomId).emit("battle:start", {
          roomId,
          questions: questions.map((q) => ({
            id: q._id,
            signLabel: q.signLabel
          }))
        });

      } catch (error) {
        socket.emit("battle:error", {
          error: error.message
        });
      }
    });


    // Submit Battle Answer
    socket.on("battle:answer", ({
      roomId,
      questionId,
      predictedLabel,
      confidence
    }) => {

      const room = rooms[roomId];

      if (!room) return;

      if (!room.players.includes(socket.user.id)) return;

      if (room.done.has(socket.user.id)) return;

      const q = room.questions.find(
        (x) => x._id.toString() === questionId
      );

      if (
        q &&
        predictedLabel === q.answer &&
        Number(confidence) >= 0.75
      ) {
        room.scores[socket.user.id] += 10;
      }

      io.to(roomId).emit("battle:score", room.scores);
    });


    // Finish Battle
    socket.on("battle:finish", async ({ roomId }) => {

      try {
        const room = rooms[roomId];

        if (!room) return;

        if (!room.players.includes(socket.user.id)) return;

        room.done.add(socket.user.id);

        if (room.done.size < 2) return;

        const [a, b] = room.players;

        const winner =
          room.scores[a] === room.scores[b]
            ? null
            : room.scores[a] > room.scores[b]
              ? a
              : b;

        if (winner) {
          await awardXP(winner, 50);
        }

        for (const player of room.players) {
          await awardXP(player, 10);
        }

        io.to(roomId).emit("battle:end", {
          scores: room.scores,
          winner
        });

        delete rooms[roomId];

      } catch (error) {
        socket.emit("battle:error", {
          error: error.message
        });
      }
    });


    // Disconnect
    socket.on("disconnect", () => {

      if (waiting?.id === socket.id) {
        waiting = null;
      }

    });

  });
}


module.exports = { initBattle };

