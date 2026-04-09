import React, { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AppContent } from "../context/AppContext";
import axios from "axios";
import PostCard from "../components/PostCard";
import { toast } from "react-toastify";

function UserProfile() {
  const { id } = useParams();
  const { backendUrl, userData, getUserData } = useContext(AppContent);
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await axios.get(
          `${backendUrl}/api/user/profile/${id}`,
          { withCredentials: true }
        );

        if (data.success) {
          setUser(data.user);
          setPosts(data.posts);

          if (
            data.user.connections.some(
              (connId) => connId.toString() === userData._id
            )
          ) setIsConnected(true);

          if (
            data.user.connectionRequests?.some(
              (reqId) => reqId.toString() === userData._id
            )
          ) setIsPending(true);
        }
      } catch {
        toast.error("Failed to load profile");
      }
    };

    if (userData) fetchProfile();
  }, [id, userData]);

  const handleConnect = async () => {
    try {
      const { data } = await axios.post(
        `${backendUrl}/api/user/send-request`,
        { userId: id },
        { withCredentials: true }
      );

      if (data.success) {
        toast.success("Request sent");
        setIsPending(true);
        getUserData();
      }
    } catch {
      toast.error("Request failed");
    }
  };

  const handleStartChat = async () => {
    const { data } = await axios.post(
      backendUrl + "/api/chat/start",
      { receiverId: id },
      { withCredentials: true }
    );

    if (data.success) {
      navigate(`/chat/${id}`);
    }
  };

  if (!user) return <div className="p-10 text-white">Loading...</div>;

  return (
    <div className="relative min-h-screen px-4 py-10">

      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-black"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,197,94,0.25),transparent_60%)]"></div>
      </div>

      <div className="max-w-2xl mx-auto text-white">

        <button
          onClick={() => navigate(-1)}
          className="mb-6 bg-white/10 px-4 py-2 rounded-full backdrop-blur border border-white/20"
        >
          ← Back
        </button>

        <div className="bg-white/10 backdrop-blur-xl border border-white/20 
        rounded-2xl p-6 text-center">

          {user.profilePic ? (
            <img
              src={user.profilePic}
              className="w-24 h-24 rounded-full mx-auto object-cover border border-white/30"
            />
          ) : (
            <div className="w-24 h-24 rounded-full mx-auto flex items-center justify-center bg-green-500 text-white text-2xl font-bold">
              {user.name?.[0]?.toUpperCase()}
            </div>
          )}

          <h2 className="text-xl font-bold mt-4">{user.name}</h2>

          {user.isAccountVerified && (
            <span className="text-green-400 text-sm">✔ Verified</span>
          )}

          <p className="text-gray-300 mt-2 text-sm">{user.bio}</p>

          <p className="text-sm mt-2 text-gray-400">
            {user.connections.length} Connections
          </p>

\          {!isConnected && !isPending && user._id !== userData._id && (
            <button
              onClick={handleConnect}
              className="mt-4 bg-green-500 px-6 py-2 rounded-full"
            >
              Connect
            </button>
          )}

          {isConnected && (
            <button
              onClick={handleStartChat}
              className="mt-4 bg-green-600 px-6 py-2 rounded-full"
            >
              Chat
            </button>
          )}
        </div>

        <div className="mt-8 space-y-6">
          {posts.map((post) => (
            <PostCard key={post._id} post={post} />
          ))}
        </div>

      </div>
    </div>
  );
}

export default UserProfile;