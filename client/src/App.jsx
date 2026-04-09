import React from 'react'
import { Routes , Route } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import ResetPassword from './pages/ResetPassword.jsx'
import VerifyEmail from './pages/verifyEmail.jsx'
import { ToastContainer} from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Profile from "./pages/Profile";
import CreatePost from './pages/CreatePost.jsx'
import UserProfile from "./pages/UserProfile";
import Explore from "./pages/Explore";
import ChatPage from './pages/ChatPage.jsx'
import MobileBottomNav from "./components/MobileBottomNav";
function App() {
  return (
    <div>
      <ToastContainer />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/create-post" element={<CreatePost />} />
        <Route path="/user/:id" element={<UserProfile />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/chat" element={<ChatPage />} />
        <Route path="/chat/:id" element={<ChatPage />} />

      </Routes>
        <MobileBottomNav />

    </div>
  )
}

export default App
