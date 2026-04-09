import express from "express";
import userAuth from "../middleware/userAuth.js";
import multer from "multer";
import {
  createPost,
  getAllPosts,
  toggleLike,
  deletePost,
  updatePost 
} from "../controllers/PostController.js";

const postRouter = express.Router();

const upload = multer({ dest: "uploads/" });

postRouter.post(
  "/create",
  userAuth,
  upload.single("media"),
  createPost
);

postRouter.get("/all", userAuth, getAllPosts);
postRouter.post("/like", userAuth, toggleLike);
postRouter.post("/delete", userAuth, deletePost);
postRouter.post("/update", userAuth, updatePost);

export default postRouter;

