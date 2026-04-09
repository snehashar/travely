import React, { useContext } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { AppContent } from "../context/AppContext";

function MobileBottomNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const { userData } = useContext(AppContent);

  if (
    location.pathname === "/login" ||
    location.pathname === "/reset-password" ||
    location.pathname === "/verify-email"
  ) return null;

  return (
    <div className="fixed bottom-0 left-0 w-full z-50 md:hidden 
      bg-black/90 backdrop-blur-lg border-t border-white/10">

      <div className="flex justify-around items-center py-3 text-white">

        <button onClick={() => navigate("/")} className="flex flex-col items-center text-xs">
          🏠
          <span>Home</span>
        </button>

        <button onClick={() => navigate("/explore")} className="flex flex-col items-center text-xs">
          🔍
          <span>Explore</span>
        </button>

        {userData && (
          <button onClick={() => navigate("/create-post")} className="flex flex-col items-center text-xs">
            ➕
            <span>Create</span>
          </button>
        )}

        {userData && (
          <button onClick={() => navigate("/chat")} className="flex flex-col items-center text-xs">
            💬
            <span>Chat</span>
          </button>
        )}

        {userData && (
          <button onClick={() => navigate("/profile")} className="flex flex-col items-center text-xs">
            👤
            <span>Profile</span>
          </button>
        )}

      </div>
    </div>
  );
}

export default MobileBottomNav;