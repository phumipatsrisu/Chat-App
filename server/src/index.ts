import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db";
import authRoute from "./routes/auth";
import messageRoute from "./routes/message";
import { createServer } from "http";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import Message from "./models/Message";

dotenv.config();
const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: { origin: "http://localhost:5173" },
});

const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use("/api", authRoute);
app.use("/api", messageRoute);

connectDB();
app.get("/", (req, res) => {
  res.send("hello world!");
});

interface SendMessagePayload {
  roomId: string;
  content: string;
}

io.use((socket, next) => {
  const token = (socket.handshake.auth.token ||
    socket.handshake.query.token) as string;
  if (!token) {
    next(new Error("No token provided"));
    return;
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as any;
    socket.data.user = decoded.user;
    next();
  } catch (error) {
    next(new Error("Token invalid"));
  }
});

io.on("connection", (socket) => {
  console.log("เข้ามา", socket.id);

  socket.on("sendMessage", async (data: SendMessagePayload) => {
    console.log(data.content);
    try {
      await new Message({
        content: data.content,
        sender: socket.data.user.id,
        room: data.roomId,
      }).save();

      io.to(data.roomId).emit("receiveMessage", {
        content: data.content,
        sender: socket.data.user.name,
        roomId: data.roomId,
      });
    } catch (error) {
      console.log(error);
      socket.emit("error", "Message not sent");
    }
  });

  socket.on("disconnect", () => {
    console.log("ออกไป", socket.id);
  });

  socket.on("joinRoom", (roomId: string) => {
    socket.join(roomId);
    console.log("user: ", socket.data.user.name, "roomId: ", roomId);
  });
});

server.listen(port, () =>
  console.log(`Example app listening on port ${port}!`),
);
