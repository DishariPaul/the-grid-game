const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname)));

app.get("/multiplayer", (req, res) => {
  res.sendFile(path.join(__dirname, "player-to-player.html"));
});

//socket section
io.on("connection", (socket) => {
  console.log("Connected:", socket.id);

  socket.on("create-room", () => {
    const roomCode = Math.random().toString(36).substring(2, 7);
    socket.join(roomCode);
    socket.data.room = roomCode;
    socket.emit("room-created", roomCode);
  });
  socket.on("join-room", (roomCode) => {
    socket.join(roomCode);
    socket.data.room = roomCode;
    socket.to(roomCode).emit("player-joined");
    socket.emit("joined-room", roomCode);
  });
  socket.on("move", ({ index, symbol }) => {
    const room = socket.data.room;
    if (!room) return;
    socket.to(room).emit("move", { index, symbol });
  });
  socket.on("reset-game", () => {
    const room = socket.data.room;
    if (!room) return;
    io.to(room).emit("reset-game");
  });
  socket.on("end-game", () => {
    const room = socket.data.room;
    if (!room) return;
    io.to(room).emit("end-game");
  });
});

server.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
