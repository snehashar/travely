import React, { useContext, useState, useRef, useEffect } from "react";
import { AppContent } from "../context/AppContext";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

function PostCard({ post, refreshPosts }) {
  const navigate = useNavigate();
  const { backendUrl, userData } = useContext(AppContent);

  const [likes, setLikes] = useState(post.likes || []);
  const [showMenu, setShowMenu] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedCaption, setEditedCaption] = useState(post.caption);

  const menuRef = useRef();

  const isLiked = likes.includes(userData?._id);
  const isOwner = post.user._id === userData?._id;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLike = async () => {
    try {
      const { data } = await axios.post(
        `${backendUrl}/api/post/like`,
        { postId: post._id },
        { withCredentials: true }
      );

      if (data.success) {
        if (data.liked) {
          setLikes([...likes, userData._id]);
        } else {
          setLikes(likes.filter((id) => id !== userData._id));
        }
      }
    } catch {
      toast.error("Like failed");
    }
  };

  const handleDelete = async () => {
    try {
      const { data } = await axios.post(
        `${backendUrl}/api/post/delete`,
        { postId: post._id },
        { withCredentials: true }
      );

      if (data.success) {
        toast.success("Post deleted");
        refreshPosts && refreshPosts();
      }
    } catch {
      toast.error("Delete failed");
    }
  };

  const handleUpdate = async () => {
    try {
      const { data } = await axios.post(
        `${backendUrl}/api/post/update`,
        {
          postId: post._id,
          caption: editedCaption,
        },
        { withCredentials: true }
      );

      if (data.success) {
        toast.success("Post updated");
        setIsEditing(false);
        refreshPosts && refreshPosts();
      }
    } catch {
      toast.error("Update failed");
    }
  };

  return (
    <div className="bg-white/10 backdrop-blur-xl border border-white/20 
    rounded-3xl overflow-hidden shadow-lg">

      <div className="flex justify-between items-center px-4 py-3">
        <div className="flex items-center gap-3">
          <img
            src={post.user.profilePic}
            className="w-10 h-10 rounded-full object-cover"
          />
          <p
            onClick={() => navigate(`/user/${post.user._id}`)}
            className="font-semibold text-white cursor-pointer"
          >
            {post.user.name}
          </p>
        </div>

        {isOwner && (
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="text-white font-extrabold text-xxl"
            >
              ⋯
            </button>

            {showMenu && (
              <div className="absolute right-0 mt-2 w-36 bg-black rounded-xl shadow-lg">
                <button
                  onClick={() => {
                    setIsEditing(true);
                    setShowMenu(false);
                  }}
                  className="block w-full text-left px-4 py-2 text-white hover:bg-gray-800"
                >
                  Edit
                </button>

                <button
                  onClick={handleDelete}
                  className="block w-full text-left px-4 py-2 text-red-400 hover:bg-gray-800"
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {post.mediaType === "video" ? (
        <video src={post.mediaUrl} controls className="w-full" />
      ) : (
        <img src={post.mediaUrl} className="w-full object-cover" />
      )}

      <div className="px-4 py-3">

        <button
          onClick={handleLike}
          className="text-2xl transition hover:scale-125"
        >
          {isLiked ? "❤️" : "🤍"}
        </button>

        <p className="text-sm text-gray-400 mt-1">
          {likes.length} likes
        </p>

        <div className="mt-2 text-shadow-white text-sm">
          {isEditing ? (
            <>
              <textarea
                value={editedCaption}
                onChange={(e) => setEditedCaption(e.target.value)}
                className="w-full bg-black/40 rounded p-2"
              />
              <div className="flex gap-2 mt-2">
                <button
                  onClick={handleUpdate}
                  className="bg-green-500 px-3 py-1 rounded"
                >
                  Save
                </button>
                <button
                  onClick={() => setIsEditing(false)}
                  className="bg-gray-500 px-3 py-1 rounded"
                >
                  Cancel
                </button>
              </div>
            </>
          ) : (
            <p className="text-amber-50 font-mono">
              
              {post.caption}
            </p>
          )}
        </div>

      </div>
    </div>
  );
}

export default PostCard;