import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { AppContent } from "../context/AppContext";
import { toast } from "react-toastify";

function RequestCard({ userId }) {
  const { backendUrl, getUserData } = useContext(AppContent);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const { data } = await axios.get(
          `${backendUrl}/api/user/profile/${userId}`, 
          { withCredentials: true }
        );

        if (data.success) {
          setUser(data.user);
        }
      } catch (error) {
        console.log(error);
      }
    };

    fetchUser();
  }, [userId]);

  const accept = async () => {
    const { data } = await axios.post(
      `${backendUrl}/api/user/accept-request`,
      { userId },
      { withCredentials: true }
    );

    if (data.success) {
      toast.success("Connection accepted");
      getUserData();
    }
  };

  const reject = async () => {
    const { data } = await axios.post(
      `${backendUrl}/api/user/reject-request`,
      { userId },
      { withCredentials: true }
    );

    if (data.success) {
      toast.success("Request rejected");
      getUserData();
    }
  };

  if (!user) return null;

  return (
    <div className="flex items-center justify-between bg-white p-4 rounded-xl shadow-md hover:shadow-lg transition">
      <div className="flex items-center gap-3">
        <img
          src={user.profilePic}
          alt="profile"
          className="w-10 h-10 rounded-full object-cover"
        />
        <span className="font-semibold text-gray-800">
          {user.name}
        </span>
      </div>

      <div className="flex gap-3">
        <button
          onClick={accept}
          className="px-4 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-full text-sm transition"
        >
          Accept
        </button>

        <button
          onClick={reject}
          className="px-4 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-full text-sm transition"
        >
          Reject
        </button>
      </div>
    </div>
  );
}

export default RequestCard;

