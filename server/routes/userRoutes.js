import express from 'express';
import userAuth from '../middleware/userAuth.js';
import { generateUploadSignature, getUserData } from '../controllers/userController.js';
import multer from 'multer';
import { updateProfile } from '../controllers/userController.js';
import { getNotifications } from "../controllers/userController.js";
import {
  sendConnectionRequest,
  acceptConnectionRequest,
  rejectConnectionRequest,
  getPublicUserProfile,
  getAllUsers,
  deleteNotification
} from "../controllers/userController.js";


const userRouter = express.Router();
const upload = multer({dest : "uploads/"})


userRouter.get('/data', userAuth ,getUserData);
userRouter.post("/update-profile", userAuth, updateProfile);
userRouter.get(
  "/upload-signature",
  userAuth,
  generateUploadSignature
);
userRouter.post("/send-request", userAuth, sendConnectionRequest);
userRouter.post("/accept-request", userAuth, acceptConnectionRequest);
userRouter.post("/reject-request", userAuth, rejectConnectionRequest);
userRouter.get("/profile/:id", userAuth, getPublicUserProfile);
userRouter.get("/all-users", userAuth, getAllUsers);
userRouter.get("/notifications", userAuth, getNotifications);
userRouter.delete(
  "/notifications/:id",
  userAuth,
  deleteNotification
);
export default userRouter;