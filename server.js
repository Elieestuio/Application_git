import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";
import { v4 as uuidv4 } from "uuid";

const app = express();
const server = createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.use(cors());
app.use(express.json());
app.use(express.static("client/dist"));
app.use(express.static("client/public"));

let debates = [];

app.get("/debates", (req, res) => {
  res.json(debates);
});

app.post("/create-debate", (req, res) => {
  const { topic } = req.body;
  const debate = { id: uuidv4(), topic, participants: [] };
  debates.push(debate);
  res.json(debate);
});

io.on("connection", (socket) => {
  socket.on("joinRoom", (room) => {
    socket.join(room);
  });

  socket.on("message", (data) => {
    io.to(data.room).emit("message", data);
  });
});

server.listen(3000, () => console.log("Serveur démarré sur http://localhost:3000"));
