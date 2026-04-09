import React, { useEffect, useState, useContext } from "react";
import { AppContent } from "../context/AppContext";
import axios from "axios";
import PostCard from "../components/PostCard";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

function Feed() {

  const { backendUrl } = useContext(AppContent);
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPosts = async () => {
    try {
      const { data } = await axios.get(
        `${backendUrl}/api/post/all`,
        { withCredentials: true }
      );

      if (data.success) {
        setPosts(data.posts);
      }
    } catch {
      toast.error("Failed to load posts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-32 text-gray-500">
        Loading...
      </div>
    );
  }

  return (
    <div className="relative min-h-screen pt-24 px-4 pb-20">

      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-black"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,197,94,0.25),transparent_60%)]"></div>
      </div>

      <div className="max-w-xl mx-auto space-y-8">
        {posts.map((post) => (
          <PostCard
            key={post._id}
            post={post}
            refreshPosts={fetchPosts}
          />
        ))}
      </div>

    </div>
  );
}

export default Feed;