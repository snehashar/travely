import React, { useContext } from "react";
import Navbar from "../components/Navbar.jsx";
import Header from "../components/Header.jsx";
import Feed from "./Feed.jsx";
import { AppContent } from "../context/AppContext";

function Home() {
  const { isLoggedIn } = useContext(AppContent);

  return (
    <div className="relative min-h-screen">

      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-black"></div>

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-10%,rgba(34,197,94,0.35),transparent_60%)]"></div>

        
        <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(34,197,94,0.15),transparent_70%)]"></div>

      
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/30 to-black"></div>
      </div>

      
      <Navbar />

    
      {!isLoggedIn ? (
        <Header />
      ) : (
        <div className="pt-24 px-3 sm:px-6 pb-24">
          <Feed />
        </div>
      )}

    </div>
  );
}

export default Home;