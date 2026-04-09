import React, { useEffect, useState, useContext } from "react";
import { AppContent } from "../context/AppContext";
import { useNavigate } from "react-router-dom";
import { assets } from "../assets/assets";
import axios from "axios";

function Explore() {
  const { backendUrl } = useContext(AppContent);
  const [users, setUsers] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUsers = async () => {
      const { data } = await axios.get(
        `${backendUrl}/api/user/all-users`,
        { withCredentials: true }
      );

      if (data.success) {
        setUsers(data.users);
      }
    };

    fetchUsers();
  }, []);

  return (
    <div className="relative min-h-screen px-4 sm:px-10 pt-24 pb-20">

      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-black"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,197,94,0.25),transparent_60%)]"></div>
      </div>
      <button
  onClick={() => navigate(-1)}
  className="mb-6 bg-white/10 text-white px-4 py-2 rounded-full backdrop-blur border border-white/20 hover:bg-white/20 transition"
>
  ← Back
</button>

      <div className="flex items-center gap-3 mb-10 text-white">
        <img src={assets.travelylogo} className="w-10 sm:w-12" />
        <h2 className="text-2xl sm:text-3xl font-bold">
          Explore Travelers
        </h2>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">

        {users.map((user) => (
          <div
            key={user._id}
            onClick={() => navigate(`/user/${user._id}`)}
            className="bg-white/10 backdrop-blur-xl border border-white/20 
            rounded-2xl p-5 text-center cursor-pointer 
            hover:scale-105 transition duration-300 shadow-lg"
          >

            <div className="relative">
              {user.profilePic ? (
                <img
                  src={user.profilePic}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-full mx-auto object-cover border-2 border-white/30"
                />
              ) : (
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full mx-auto flex items-center justify-center bg-green-500 text-white text-xl font-bold">
                  {user.name?.[0]?.toUpperCase()}
                </div>
              )}

              {user.isAccountVerified && (
                <span className="absolute bottom-1 right-6 bg-green-500 text-white text-xs px-2 py-0.5 rounded-full">
                  ✔
                </span>
              )}
            </div>

            <h3 className="mt-4 font-semibold text-white text-sm sm:text-base">
              {user.name}
            </h3>

            {user.bio && (
              <p className="text-xs text-gray-300 mt-2 line-clamp-2">
                {user.bio}
              </p>
            )}

            <p className="text-xs text-gray-400 mt-2">
              {user.connections?.length || 0} connections
            </p>

          </div>
        ))}

      </div>
    </div>
  );
}

export default Explore;