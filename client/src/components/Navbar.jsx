import React, { useContext, useEffect, useState } from "react";
import { assets } from "../assets/assets.js";
import { useNavigate, useLocation } from "react-router-dom";
import { AppContent } from "../context/AppContext.jsx";
import { toast } from "react-toastify";
import axios from "axios";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    userData,
    backendUrl,
    setIsLoggedIn,
    setUserData,
    chatUnread,
    setChatUnread,
    socket
  } = useContext(AppContent);

  const [notifications, setNotifications] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);

  const fetchNotifications = async () => {
    try {
      const { data } = await axios.get(
        backendUrl + "/api/user/notifications",
        { withCredentials: true }
      );
      if (data.success) setNotifications(data.notifications);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const { data } = await axios.get(
          backendUrl + "/api/chat/unread-count",
          { withCredentials: true }
        );

        if (data.success) {
          const total = Object.values(data.unreadCounts || {}).reduce(
            (a, b) => a + b,
            0
          );
          setChatUnread(total);
        }
      } catch (err) {
        console.log("Unread fetch error");
      }
    };

    if (userData) {
      fetchUnread();
      fetchNotifications();
    }
  }, [userData, location]);

  useEffect(() => {
    if (!socket || !userData?._id) return;

    socket.emit("user_online", userData._id);

    const handleReceive = (msg) => {
      if (
        msg.sender !== userData._id &&
        msg.receiver === userData._id
      ) {
        setChatUnread(prev => prev + 1);
      }
    };

    const handleSeen = ({ status }) => {
      if (status?.seen) {
        setChatUnread(prev => Math.max(prev - 1, 0));
      }
    };

    socket.on("receive_message", handleReceive);
    socket.on("message_status_updated", handleSeen);

    return () => {
      socket.off("receive_message", handleReceive);
      socket.off("message_status_updated", handleSeen);
    };
  }, [socket, userData]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const sendVerificationOtp = async () => {
    try {
      const { data } = await axios.post(
        backendUrl + "/api/auth/send-verify-otp",
        {},
        { withCredentials: true }
      );

      if (data.success) {
        toast.success("Verification OTP sent");
        navigate("/verify-email");
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const logout = async () => {
    try {
      const { data } = await axios.post(
        backendUrl + "/api/auth/logout",
        {},
        { withCredentials: true }
      );

      if (data.success) {
        setIsLoggedIn(false);
        setUserData(null);
        navigate("/");
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div className="fixed top-0 w-full z-50">
      <div className="flex justify-between items-center px-6 sm:px-16 py-4 backdrop-blur-md bg-gradient-to-b from-black/60 via-black/30 to-transparent">

        <div onClick={() => navigate("/")} className="flex items-center gap-2 cursor-pointer">
          <img src={assets.travelylogo} className="w-9" />
          <span className="text-white font-semibold text-lg">Travely</span>
        </div>

        {userData && (
          <div className="hidden md:flex gap-10 text-gray-200 font-medium">

            <button onClick={() => navigate("/")} className="hover:text-white">Feed</button>
            <button onClick={() => navigate("/explore")} className="hover:text-white">Explore</button>

            <div className="relative">
              <button
                onClick={() => navigate("/chat")}
                className="hover:text-white"
              >
                Chat
              </button>

              {chatUnread > 0 && (
                <span className="absolute -top-2 -right-3 bg-red-500 text-white text-xs px-1.5 rounded-full">
                  {chatUnread > 99 ? "99+" : chatUnread}
                </span>
              )}
            </div>

            <button
              onClick={() => navigate("/create-post")}
              className="px-5 py-2 bg-green-500 hover:bg-green-600 rounded-full text-white"
            >
              + Create
            </button>

          </div>
        )}

        <div className="flex items-center gap-5">

          {userData ? (
            <div className="relative group">

              <div
                onClick={() => navigate("/profile")}
                className="w-10 h-10 rounded-full overflow-hidden border-2 border-green-500 cursor-pointer"
              >
                {userData?.profilePic ? (
                  <img src={userData.profilePic} className="w-full h-full object-cover" />
                ) : (
                  <div className="flex items-center justify-center h-full bg-green-500 text-white">
                    {userData?.name?.[0]?.toUpperCase()}
                  </div>
                )}
              </div>

              {unreadCount > 0 && (
                <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs px-1 rounded-full">
                  {unreadCount}
                </div>
              )}

              <div className="absolute right-0 mt-3 w-44 bg-white rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition">
                <ul className="py-2 text-sm text-gray-700">
                  <li onClick={() => navigate("/profile")} className="px-4 py-2 hover:bg-gray-100">My Profile</li>

                  {!userData?.isAccountVerified && (
                    <li onClick={sendVerificationOtp} className="px-4 py-2 text-orange-500 hover:bg-gray-100">
                      Verify Email
                    </li>
                  )}

                  <li onClick={logout} className="px-4 py-2 text-red-500 hover:bg-gray-100">Logout</li>
                </ul>
              </div>

            </div>
          ) : (
            <div className="hidden md:flex gap-5">
              <button onClick={() => navigate("/login")} className="text-gray-200">
                Log In
              </button>
              <button
                onClick={() => navigate("/login")}
                className="bg-green-500 px-6 py-2 rounded-full text-white"
              >
                Join Free
              </button>
            </div>
          )}

          <div className="md:hidden text-white text-2xl">
            <button onClick={() => setMenuOpen(!menuOpen)}>☰</button>
          </div>

        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-black/90 text-white p-6 flex flex-col gap-5">
          <button onClick={() => navigate("/")}>Feed</button>
          <button onClick={() => navigate("/explore")}>Explore</button>
        </div>
      )}
    </div>
  );
}

export default Navbar;

// import React, { useContext, useEffect, useState } from "react";
// import { assets } from "../assets/assets.js";
// import { useNavigate, useLocation } from "react-router-dom";
// import { AppContent } from "../context/AppContext.jsx";
// import { toast } from "react-toastify";
// import axios from "axios";

// function Navbar() {
//   const navigate = useNavigate();
//   const location = useLocation();

//   const {
//     userData,
//     backendUrl,
//     setIsLoggedIn,
//     setUserData,
//     chatUnread
//   } = useContext(AppContent);

//   const [notifications, setNotifications] = useState([]);
//   const [menuOpen, setMenuOpen] = useState(false);

//   const fetchNotifications = async () => {
//     try {
//       const { data } = await axios.get(
//         backendUrl + "/api/user/notifications",
//         { withCredentials: true }
//       );

//       if (data.success) {
//         setNotifications(data.notifications);
//       }
//     } catch (error) {
//       console.log(error);
//     }
//   };

//   useEffect(() => {
//     if (userData) fetchNotifications();
//   }, [userData, location]);

//   const unreadCount = notifications.filter((n) => !n.isRead).length;

//   const sendVerificationOtp = async () => {
//     try {
//       const { data } = await axios.post(
//         backendUrl + "/api/auth/send-verify-otp",
//         {},
//         { withCredentials: true }
//       );

//       if (data.success) {
//         toast.success("Verification OTP sent");
//         navigate("/verify-email");
//       } else {
//         toast.error(data.message);
//       }
//     } catch (error) {
//       toast.error(error.message);
//     }
//   };

//   const logout = async () => {
//     try {
//       const { data } = await axios.post(
//         backendUrl + "/api/auth/logout",
//         {},
//         { withCredentials: true }
//       );

//       if (data.success) {
//         setIsLoggedIn(false);
//         setUserData(null);
//         navigate("/");
//       }
//     } catch (error) {
//       toast.error(error.message);
//     }
//   };

//   return (
//     <div className="fixed top-0 w-full z-50">

//       <div className="flex justify-between items-center px-6 sm:px-16 py-4 backdrop-blur-md bg-gradient-to-b from-black/60 via-black/30 to-transparent">

//         {/* LOGO */}
//         <div onClick={() => navigate("/")} className="flex items-center gap-2 cursor-pointer">
//           <img src={assets.travelylogo} className="w-9" />
//           <span className="text-white font-semibold text-lg">Travely</span>
//         </div>

//         {/* CENTER LINKS */}
//         {userData && (
//           <div className="hidden md:flex gap-10 text-gray-200 font-medium">

//             <button onClick={() => navigate("/")} className="hover:text-white">Feed</button>
//             <button onClick={() => navigate("/explore")} className="hover:text-white">Explore</button>

//             {/* ✅ CHAT WITH BADGE */}
//             <div className="relative">
//               <button
//                 onClick={() => navigate("/chat")}
//                 className="hover:text-white"
//               >
//                 Chat
//               </button>

//               {chatUnread > 0 && (
//                 <span className="absolute -top-2 -right-3 bg-red-500 text-white text-xs px-1.5 rounded-full">
//                   {chatUnread}
//                 </span>
//               )}
//             </div>

//             <button
//               onClick={() => navigate("/create-post")}
//               className="px-5 py-2 bg-green-500 hover:bg-green-600 rounded-full text-white"
//             >
//               + Create
//             </button>

//           </div>
//         )}

//         {/* RIGHT SIDE */}
//         <div className="flex items-center gap-5">

//           {userData ? (
//             <div className="relative group">

//               <div
//                 onClick={() => navigate("/profile")}
//                 className="w-10 h-10 rounded-full overflow-hidden border-2 border-green-500 cursor-pointer"
//               >
//                 {userData?.profilePic ? (
//                   <img src={userData.profilePic} className="w-full h-full object-cover" />
//                 ) : (
//                   <div className="flex items-center justify-center h-full bg-green-500 text-white">
//                     {userData?.name?.[0]?.toUpperCase()}
//                   </div>
//                 )}
//               </div>

//               {unreadCount > 0 && (
//                 <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs px-1 rounded-full">
//                   {unreadCount}
//                 </div>
//               )}

//               <div className="absolute right-0 mt-3 w-44 bg-white rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition">
//                 <ul className="py-2 text-sm text-gray-700">
//                   <li onClick={() => navigate("/profile")} className="px-4 py-2 hover:bg-gray-100">My Profile</li>
//                   {!userData?.isAccountVerified && (
//                     <li onClick={sendVerificationOtp} className="px-4 py-2 text-orange-500 hover:bg-gray-100">
//                       Verify Email
//                     </li>
//                   )}
//                   <li onClick={logout} className="px-4 py-2 text-red-500 hover:bg-gray-100">Logout</li>
//                 </ul>
//               </div>

//             </div>
//           ) : (
//             <div className="hidden md:flex gap-5">
//               <button onClick={() => navigate("/login")} className="text-gray-200">Log In</button>
//               <button onClick={() => navigate("/login")} className="bg-green-500 px-6 py-2 rounded-full text-white">
//                 Join Free
//               </button>
//             </div>
//           )}

//           <div className="md:hidden text-white text-2xl">
//             <button onClick={() => setMenuOpen(!menuOpen)}>☰</button>
//           </div>

//         </div>
//       </div>

//       {menuOpen && (
//         <div className="md:hidden bg-black/90 text-white p-6 flex flex-col gap-5">
//           <button onClick={() => navigate("/")}>Feed</button>
//           <button onClick={() => navigate("/explore")}>Explore</button>
//         </div>
//       )}
//     </div>
//   );
// }

// export default Navbar;