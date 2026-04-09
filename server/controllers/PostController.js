
import postModel from "../models/postModel.js";
import cloudinary from "../config/cloudinary.js";
import fs from "fs";

export const createPost = async (req, res) => {
  try {
    const { caption } = req.body;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Media required",
      });
    }

    const result = await cloudinary.uploader.upload(
      req.file.path,
      {
        folder: "travely_posts",
        resource_type: "auto",
      }
    );

    fs.unlinkSync(req.file.path);

    const post = await postModel.create({
      user: req.userId,
      caption,
      mediaUrl: result.secure_url,
      mediaType:
        result.resource_type === "video"
          ? "video"
          : "image",
    });

    res.json({ success: true, post });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
export const getAllPosts = async (req, res) => {
  try {
    const posts = await postModel
      .find()
      .populate("user", "name profilePic")
      .sort({ createdAt: -1 });

    res.json({ success: true, posts });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const toggleLike = async (req, res) => {
  try {
    const { postId } = req.body;

    const post = await postModel.findById(postId);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    const alreadyLiked = post.likes.includes(req.userId);

    if (alreadyLiked) {
      post.likes = post.likes.filter(
        (id) => id.toString() !== req.userId
      );
    } else {
      post.likes.push(req.userId);
    }

    await post.save();

    res.json({
      success: true,
      likesCount: post.likes.length,
      liked: !alreadyLiked,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const deletePost = async (req, res) => {
  try {
    const { postId } = req.body;

    const post = await postModel.findById(postId);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    if (post.user.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: "Not authorized",
      });
    }

    await post.deleteOne();

    res.json({ success: true });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updatePost = async (req, res) => {
  try {
    const { postId, caption } = req.body;

    const post = await postModel.findById(postId);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    // Only owner can edit
    if (post.user.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: "Not authorized",
      });
    }

    post.caption = caption ?? post.caption;
    await post.save();

    res.json({ success: true, post });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};