import React, { useEffect, useState, useContext, useRef } from "react";
import { AppContent } from "../context/AppContext";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function ChatPage() {
  const { backendUrl, userData, setChatUnread, socket } = useContext(AppContent);
  const navigate = useNavigate();

  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [unreadCounts, setUnreadCounts] = useState({});

  const scrollRef = useRef(null);

  const formatLastSeen = (time) => {
    const diff = (Date.now() - new Date(time)) / 1000;
    if (diff < 60) return "just now";
    if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} hrs ago`;
    return new Date(time).toLocaleDateString();
  };

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const { data } = await axios.get(backendUrl + "/api/chat/unread-count", { withCredentials: true });
        if (data.success) setUnreadCounts(data.unreadCounts || {});
      } catch (err) {
        console.log("Unread fetch error");
      }
    };
    fetchUnread();
  }, [backendUrl]);

  useEffect(() => {
    const totalUnread = Object.values(unreadCounts).reduce((a, b) => a + b, 0);
    setChatUnread(totalUnread);
  }, [unreadCounts]);

  useEffect(() => {
    if (selectedChat) {
      setUnreadCounts(prev => ({ ...prev, [selectedChat._id]: 0 }));
    }
  }, [selectedChat]);

  useEffect(() => {
    const fetchChats = async () => {
      const { data } = await axios.get(backendUrl + "/api/chat/my-chats", { withCredentials: true });
      if (data.success) setChats(data.chats);
    };
    fetchChats();
  }, [backendUrl]);

  const loadMessages = async (chat) => {
    setSelectedChat(chat);
    await axios.post(backendUrl + "/api/chat/mark-read", { chatId: chat._id }, { withCredentials: true });
    const { data } = await axios.get(backendUrl + "/api/chat/messages/" + chat._id, { withCredentials: true });
    if (data.success) {
      setMessages(data.messages);
      socket.emit("join_chat", chat._id);
      data.messages.forEach(msg => {
        const senderId = msg.sender?._id || msg.sender;
        if (senderId !== userData?._id && !msg.seen) {
          socket.emit("message_seen", { messageId: msg._id, senderId });
        }
      });
    }
  };

  useEffect(() => {
    if (!userData?._id) return;
    socket.emit("user_online", userData._id);
    socket.on("online_users", setOnlineUsers);
    socket.on("receive_message", newMessage => {
      if (newMessage.sender === userData?._id) return;
      if (newMessage.receiver !== userData?._id) return;
      const activeChatId = selectedChat?._id;
      if (activeChatId === newMessage.chatId) {
        setMessages(prev => [...prev, newMessage]);
        socket.emit("message_seen", { messageId: newMessage._id, senderId: newMessage.sender });
      } else {
        socket.emit("message_delivered", { messageId: newMessage._id, senderId: newMessage.sender });
        setUnreadCounts(prev => ({ ...prev, [newMessage.chatId]: (prev[newMessage.chatId] || 0) + 1 }));
      }
    });

    socket.on("message_status_updated", ({ messageId, status }) => {
      setMessages(prev => prev.map(msg => msg._id === messageId ? { ...msg, delivered: status.delivered ?? msg.delivered, seen: status.seen ?? msg.seen } : msg));
    });

    return () => {
      socket.off("receive_message");
      socket.off("message_status_updated");
      socket.off("online_users");
    };
  }, [userData, selectedChat]);

  const handleSend = async () => {
    if (!text.trim() || !selectedChat) return;
    const { data } = await axios.post(backendUrl + "/api/chat/send", { chatId: selectedChat._id, text }, { withCredentials: true });
    if (data.success) {
      const newMsg = data.message;
      setMessages(prev => [...prev, newMsg]);
      const receiver = selectedChat.members.find(m => m._id !== userData._id);
      socket.emit("send_message", { ...newMsg, receiver: receiver._id });
      setText("");
    }
  };

  const otherUser = selectedChat?.members?.find(m => m._id !== userData?._id);

  return (
    <div className="relative h-screen flex overflow-hidden">
      {/* Background stays same */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-black"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,197,94,0.25),transparent_60%)]"></div>
      </div>

      {/* Sidebar - Mobile: hidden if chat selected */}
      <div className={`${selectedChat ? "hidden md:flex" : "flex"} 
        w-full md:w-80 lg:w-96 flex-col backdrop-blur-xl bg-white/10 border-r border-white/10`}>
        
        <div className="p-4 border-b border-white/10">
          <button onClick={() => navigate(-1)} className="mb-4 text-white bg-white/10 px-4 py-1.5 rounded-full border border-white/20 text-sm">
            ← Back
          </button>
          <h2 className="text-xl font-bold text-white">Messages</h2>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {chats.map(chat => {
            const contact = chat.members.find(m => m._id !== userData?._id);
            return (
              <div key={chat._id} onClick={() => loadMessages(chat)}
                className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${selectedChat?._id === chat._id ? "bg-white/20" : "hover:bg-white/10"}`}>
                <img src={contact?.profilePic} className="w-12 h-12 rounded-full object-cover border border-white/20" alt="profile" />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center">
                    <p className="text-white text-sm font-medium truncate">{contact?.name}</p>
                    {unreadCounts[chat._id] > 0 && (
                      <span className="bg-green-500 text-white text-[10px] px-2 py-0.5 rounded-full">
                        {unreadCounts[chat._id]}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className={`${selectedChat ? "flex" : "hidden md:flex"} flex-1 flex-col h-full`}>
        {selectedChat ? (
          <>
            <div className="flex items-center gap-3 p-4 bg-white/5 border-b border-white/10 backdrop-blur-md">
              <button onClick={() => setSelectedChat(null)} className="md:hidden text-white text-2xl mr-2">
                ←
              </button>
              <img src={otherUser?.profilePic} className="w-10 h-10 rounded-full border border-white/20" onClick={() => navigate(`/user/${otherUser._id}`)} alt="profile" />
              <div className="min-w-0">
                <p className="text-white font-semibold truncate">{otherUser?.name}</p>
                <p className="text-[11px] text-gray-400">
                  {onlineUsers.includes(otherUser?._id) ? <span className="text-green-400">Online</span> : 
                   otherUser?.lastSeen ? `Last seen ${formatLastSeen(otherUser.lastSeen)}` : "Offline"}
                </p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 custom-scrollbar pb-24">
              {messages.map(msg => {
                const isMine = (msg.sender?._id || msg.sender) === userData?._id;
                return (
                  <div key={msg._id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[85%] md:max-w-[70%] px-4 py-2 rounded-2xl shadow-lg ${isMine ? "bg-green-600 text-white rounded-tr-none" : "bg-white/10 text-white rounded-tl-none border border-white/10"}`}>
                      <p className="text-sm leading-relaxed">{msg.text}</p>
                      <div className="flex items-center justify-end gap-1 mt-1">
                        <span className="text-[9px] text-gray-300">
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                        {isMine && (
                          <span className={`text-[12px] ${msg.seen ? "text-amber-300" : "text-gray-300"}`}>
                            {msg.seen ? "✓✓" : msg.delivered ? "✓✓" : "✓"}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={scrollRef}></div>
            </div>

            <div className="p-4 bg-white/5 border-t border-white/10 backdrop-blur-md sticky bottom-14 z-10">
              <div className="max-w-4xl mx-auto flex gap-2">
                <input
                  value={text}
                  onChange={e => setText(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleSend()}
                  className="flex-1 bg-white/10 text-white rounded-full px-5 py-2.5 focus:outline-none focus:ring-1 focus:ring-green-500 border border-white/10 text-sm"
                  placeholder="Type a message..."
                />
                <button onClick={handleSend} className="bg-green-500 hover:bg-green-600 text-white px-6 rounded-full transition-colors font-medium text-sm">
                  Send
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 space-y-2">
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
               <span className="text-2xl">💬</span>
            </div>
            <p>Select a chat to start messaging</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default ChatPage;