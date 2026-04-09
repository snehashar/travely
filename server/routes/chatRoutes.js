import express from "express";
import userAuth from "../middleware/userAuth.js";
import {
  startChat,
  getMyChats,
  sendMessage,
  getMessages,
  markMessagesAsRead,
  getUnreadCounts
} from "../controllers/chatController.js";

const chatRouter = express.Router();

chatRouter.post("/start", userAuth, startChat);
chatRouter.get("/my-chats", userAuth, getMyChats);
chatRouter.post("/send", userAuth, sendMessage);
chatRouter.get("/messages/:chatId", userAuth, getMessages);
chatRouter.post("/mark-read", userAuth, markMessagesAsRead);

chatRouter.get("/unread-count", userAuth, getUnreadCounts);

export default chatRouter;
// import express from "express";
// import userAuth from "../middleware/userAuth.js";
// import {
//   startChat,
//   getMyChats,
//   sendMessage,
//   getMessages,
//   markMessagesAsRead
// } from "../controllers/chatController.js";

// const chatRouter = express.Router();

// chatRouter.post("/start", userAuth, startChat);
// chatRouter.get("/my-chats", userAuth, getMyChats);
// chatRouter.post("/send", userAuth, sendMessage);
// chatRouter.get("/messages/:chatId", userAuth, getMessages);
// chatRouter.post("/mark-read", userAuth, markMessagesAsRead);

// export default chatRouter;