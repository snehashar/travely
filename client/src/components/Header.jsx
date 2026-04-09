import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AppContent } from "../context/AppContext";
import hero from "../assets/hero-travel.png";

function Header() {
  const navigate = useNavigate();
  const { isLoggedIn } = useContext(AppContent);

  return (
    <div className="relative h-screen w-full flex items-center justify-center overflow-hidden text-white">

      
      <img
        src={hero}
        className="absolute inset-0 w-full h-full object-cover scale-105"
      />

      <div className="absolute inset-0 bg-black/60"></div>

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-10%,rgba(34,197,94,0.6),transparent_55%)]"></div>

      <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(34,197,94,0.15),transparent_70%)]"></div>

      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/30 to-black/80"></div>

      <div className="relative z-10 text-center px-6 max-w-5xl">

        <div className="mb-6 inline-flex items-center gap-2 px-6 py-2 rounded-full bg-white/10 border border-white/20 backdrop-blur-md text-sm">
          🌍 Join 2M+ travelers worldwide
        </div>

        <h1 className="text-5xl sm:text-7xl font-bold leading-tight tracking-tight">
          Connect. Explore.
          <br />
          <span className="text-green-400 drop-shadow-[0_0_25px_rgba(34,197,94,0.7)]">
            Travel Together.
          </span>
        </h1>

        <p className="mt-6 text-gray-300 text-lg max-w-2xl mx-auto">
          Travely is where travelers meet, share stories, and explore the world
          together. Your next adventure starts here.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">

          {!isLoggedIn ? (
            <>
              <button
                onClick={() => navigate("/login")}
                className="px-10 py-4 rounded-full text-lg font-semibold text-white
                bg-gradient-to-r from-green-400 to-green-500
                shadow-[0_0_30px_rgba(34,197,94,0.6)]
                hover:scale-105 transition"
              >
                Join Travely →
              </button>

              <button
                onClick={() => navigate("/explore")}
                className="px-10 py-4 rounded-full text-lg
                border border-white/30 bg-white/5 backdrop-blur-md
                hover:bg-white/10 transition"
              >
                Start Exploring
              </button>
            </>
          ) : (
            <>
              <button className="px-10 py-4 bg-green-500 rounded-full">
                Create Post
              </button>
              <button className="px-10 py-4 border border-white/30 rounded-full">
                Go to Feed
              </button>
            </>
          )}

        </div>
      </div>
    </div>
  );
}

export default Header;