import { createContext, useState, useEffect } from "react";
import axios from "axios";
import { io } from "socket.io-client";

export const AppContent = createContext();

export const AppContextProvider = ({ children }) => {

  const backendUrl = import.meta.env.VITE_BACKEND_URL;

  const [userData, setUserData] = useState(null);
  const [chatUnread, setChatUnread] = useState(0);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    const s = io(backendUrl, { withCredentials: true });
    setSocket(s);
    return () => s.disconnect();
  }, [backendUrl]);

  return (
    <AppContent.Provider value={{
      backendUrl,
      userData,
      setUserData,
      socket,
      chatUnread,
      setChatUnread
    }}>
      {children}
    </AppContent.Provider>
  );
};

// import { createContext, useState, useEffect, useRef } from "react";
// import { toast } from "react-toastify";
// import axios from "axios";
// import { io } from "socket.io-client";

// export const AppContent = createContext();

// export const AppContextProvider = (props) => {

//   axios.defaults.withCredentials = true;

//   const backendUrl = import.meta.env.VITE_BACKEND_URL;

//   const [isLoggedIn, setIsLoggedIn] = useState(false);
//   const [userData, setUserData] = useState(null);

//   const [chatUnread, setChatUnread] = useState(0);

//   const socketRef = useRef(null);

//   useEffect(() => {
//     socketRef.current = io(backendUrl, {
//       withCredentials: true
//     });

//     return () => {
//       socketRef.current.disconnect();
//     };
//   }, []);

//   const socket = socketRef.current;

//   const getUserData = async () => {
//     try {
//       const { data } = await axios.get(backendUrl + "/api/user/data");
//       data.success
//         ? setUserData(data.userData)
//         : toast.error(data.message);
//     } catch (error) {
//       toast.error(error.message);
//     }
//   };

//   const getAuthState = async () => {
//     try {
//       const { data } = await axios.get(backendUrl + "/api/auth/is-auth");

//       if (data.success) {
//         setIsLoggedIn(true);
//         getUserData();
//       }

//     } catch (error) {
//       toast.error(error.message);
//     }
//   };

//   useEffect(() => {
//     getAuthState();
//   }, []);

//   const value = {
//     backendUrl,
//     isLoggedIn,
//     setIsLoggedIn,
//     userData,
//     setUserData,
//     getUserData,

//     socket,
//     chatUnread,
//     setChatUnread
//   };

//   return (
//     <AppContent.Provider value={value}>
//       {props.children}
//     </AppContent.Provider>
//   );
// };