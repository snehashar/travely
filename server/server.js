import express from "express";
import cors from "cors";
import 'dotenv/config';
import cookieParser from 'cookie-parser';
import connectDB from "./config/mongodb.js";
import dotenv from 'dotenv';
import http from "http";
import { Server } from "socket.io";

import authRouter from "./routes/authRoutes.js";
import userRouter from "./routes/userRoutes.js";
import postRouter from "./routes/postRoutes.js";
import chatRouter from "./routes/chatRoutes.js";
import chatModel from "./models/chatModel.js";
import messageModel from "./models/messageModel.js";
import userModel from "./models/userModel.js";

const app = express();
const port  = process.env.PORT || 4000;

dotenv.config();

const server = http.createServer(app);


const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174'
];

const corsOptions = {
  origin: function (origin, callback) {
    if (
      !origin ||
      allowedOrigins.includes(origin) ||
      origin.endsWith(".vercel.app")
    ) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true
};

app.use(cors(corsOptions));


const io = new Server(server, {
  cors: {
    origin: function (origin, callback) {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        origin.endsWith(".vercel.app")
      ) {
        callback(null, true);
      } else {
        callback(new Error("Socket CORS error"));
      }
    },
    credentials: true
  }
});

app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => {
  res.send("Api working");
});

app.use("/api/auth", authRouter);
app.use("/api/user", userRouter);
app.use("/api/post", postRouter);
app.use("/api/chat", chatRouter);


const onlineUsers = {};

io.on("connection", (socket) => {

  socket.on("user_online", async (userId) => {

    socket.userId = userId;
    onlineUsers[userId] = socket.id;

    socket.join(userId);

    await userModel.findByIdAndUpdate(userId, {
      lastSeen: new Date()
    });

    io.emit("online_users", Object.keys(onlineUsers));
  });

  socket.on("join_chat", (chatId) => {
    socket.join(chatId);
  });

  socket.on("send_message", async (message) => {

    const chat = await chatModel.findById(message.chatId);

    chat.members.forEach(memberId => {
      io.to(memberId.toString()).emit("receive_message", message);
    });

  });

  socket.on("message_delivered", async (data) => {

    await messageModel.findByIdAndUpdate(
      data.messageId,
      { delivered: true }
    );

    io.to(data.senderId.toString()).emit("message_status_updated", {
      messageId: data.messageId,
      status: { delivered: true }
    });

  });

  socket.on("message_seen", async (data) => {

    await messageModel.findByIdAndUpdate(
      data.messageId,
      { seen: true, delivered: true }
    );

    io.to(data.senderId.toString()).emit("message_status_updated", {
      messageId: data.messageId,
      status: { seen: true, delivered: true }
    });

  });

  socket.on("disconnect", async () => {

    for (const userId in onlineUsers) {

      if (onlineUsers[userId] === socket.id) {

        await userModel.findByIdAndUpdate(userId, {
          lastSeen: new Date()
        });

        delete onlineUsers[userId];
        break;
      }
    }

    io.emit("online_users", Object.keys(onlineUsers));
  });

});


const startServer = async () => {
  try {

    await connectDB();

    server.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });

  } catch (error) {
    console.error("Database connection failed:", error);
    process.exit(1);
  }
};

startServer();