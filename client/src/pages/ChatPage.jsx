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
        const { data } = await axios.get(
          backendUrl + "/api/chat/unread-count",
          { withCredentials: true }
        );

        if (data.success) {
          setUnreadCounts(data.unreadCounts || {});
        }
      } catch (err) {
        console.log("Unread fetch error");
      }
    };

    fetchUnread();
  }, [backendUrl]);

  useEffect(() => {
    const totalUnread = Object.values(unreadCounts).reduce(
      (a, b) => a + b,
      0
    );
    setChatUnread(totalUnread);
  }, [unreadCounts]);

  useEffect(() => {
    if (selectedChat) {
      setUnreadCounts(prev => ({
        ...prev,
        [selectedChat._id]: 0
      }));
    }
  }, [selectedChat]);

  useEffect(() => {
    const fetchChats = async () => {
      const { data } = await axios.get(
        backendUrl + "/api/chat/my-chats",
        { withCredentials: true }
      );
      if (data.success) setChats(data.chats);
    };
    fetchChats();
  }, [backendUrl]);

  const loadMessages = async (chat) => {

    setSelectedChat(chat);

    await axios.post(
      backendUrl + "/api/chat/mark-read",
      { chatId: chat._id },
      { withCredentials: true }
    );

    const { data } = await axios.get(
      backendUrl + "/api/chat/messages/" + chat._id,
      { withCredentials: true }
    );

    if (data.success) {

      setMessages(data.messages);
      socket.emit("join_chat", chat._id);

      data.messages.forEach(msg => {
        const senderId = msg.sender?._id || msg.sender;

        if (senderId !== userData?._id && !msg.seen) {
          socket.emit("message_seen", {
            messageId: msg._id,
            senderId
          });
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

      socket.emit("message_seen", {
        messageId: newMessage._id,
        senderId: newMessage.sender
      });

    } else {

      socket.emit("message_delivered", {
        messageId: newMessage._id,
        senderId: newMessage.sender
      });

      setUnreadCounts(prev => ({
        ...prev,
        [newMessage.chatId]: (prev[newMessage.chatId] || 0) + 1
      }));
    }
  });

  socket.on("message_status_updated", ({ messageId, status }) => {
    setMessages(prev =>
      prev.map(msg =>
        msg._id === messageId
          ? {
              ...msg,
              delivered: status.delivered ?? msg.delivered,
              seen: status.seen ?? msg.seen
            }
          : msg
      )
    );
  });

  return () => {
    socket.off("receive_message");
    socket.off("message_status_updated");
    socket.off("online_users");
  };

}, [userData, selectedChat]);

  const handleSend = async () => {

    if (!text.trim() || !selectedChat) return;

    const { data } = await axios.post(
      backendUrl + "/api/chat/send",
      {
        chatId: selectedChat._id,
        text
      },
      { withCredentials: true }
    );

    if (data.success) {

      const newMsg = data.message;
      setMessages(prev => [...prev, newMsg]);

      const receiver = selectedChat.members.find(
        m => m._id !== userData._id
      );

      socket.emit("send_message", {
        ...newMsg,
        receiver: receiver._id
      });

      setText("");
    }
  };

  const otherUser = selectedChat?.members?.find(
    m => m._id !== userData?._id
  );

  return (

    <div className="relative h-screen flex">

      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-black"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,197,94,0.25),transparent_60%)]"></div>
      </div>

      <div className={`${selectedChat ? "hidden md:block" : "block"} 
        w-full md:w-1/3 backdrop-blur-xl bg-white/10 border-r border-white/10 p-4 overflow-y-auto`}>

        <button
          onClick={() => navigate(-1)}
          className="mb-4 text-white bg-white/10 px-4 py-2 rounded-full border"
        >
          ← Back
        </button>

        <h2 className="text-xl font-bold text-white mb-4">Messages</h2>

        {chats.map(chat => {

          const contact = chat.members.find(
            m => m._id !== userData?._id
          );

          return (
            <div
              key={chat._id}
              onClick={() => loadMessages(chat)}
              className="flex items-center gap-3 p-3 rounded-xl cursor-pointer hover:bg-white/10"
            >

              <img
                src={contact?.profilePic}
                className="w-10 h-10 rounded-full object-cover border"
              />
              <div className="flex-1 flex justify-between items-center">

                <p className="text-white text-sm font-medium">
                  {contact?.name}
                </p>

                {unreadCounts[chat._id] > 0 && (
                  <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                    {unreadCounts[chat._id]}
                  </span>
                )}

              </div>
            </div>
          );
        })}
      </div>

      <div className={`${selectedChat ? "flex" : "hidden md:flex"} flex-1 flex-col`}>
    
        {selectedChat ? (
          <>
            <div className="flex items-center gap-3 p-4 bg-white/10 border-b">

              <button
                onClick={() => setSelectedChat(null)}
                className="md:hidden text-white text-lg"
              >
                ←
              </button>

              <img
                src={otherUser?.profilePic}
                className="w-10 h-10 rounded-full"
                onClick={() => navigate(`/user/${otherUser._id}`)}
              />

              <div>
                <p className="text-white font-semibold">{otherUser?.name}</p>
                <p className="text-xs text-gray-400">
                  {onlineUsers.includes(otherUser?._id)
                    ? "Online"
                    : otherUser?.lastSeen
                    ? `Last seen ${formatLastSeen(otherUser.lastSeen)}`
                    : "Offline"}
                </p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">

              {messages.map(msg => {

                const isMine =
                  (msg.sender?._id || msg.sender) === userData?._id;

                return (
                  <div
                    key={msg._id}
                    className={`flex ${isMine ? "justify-end" : "justify-start"}`}
                  >

                    <div
                      className={`max-w-[70%] px-4 py-2 rounded-2xl ${
                        isMine
                          ? "bg-green-600 text-white"
                          : "bg-white/10 text-white"
                      }`}
                    >
                      <p className="text-sm">{msg.text}</p>

                      <p className="text-[10px] text-gray-300 mt-1 text-right">
                        {new Date(msg.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit"
                        })}
                      </p>

                      {isMine && (
                        <div className="flex justify-end mt-1">

                          {!msg.delivered && !msg.seen && (
                            <span className="text-[10px] text-gray-300">✓</span>
                          )}

                          {msg.delivered && !msg.seen && (
                            <span className="text-[10px] text-gray-300">✓✓</span>
                          )}

                          {msg.seen && (
                            <span className="text-[10px] text-amber-300 font-bold">✓✓</span>
                          )}

                        </div>
                      )}

                    </div>

                  </div>
                );
              })}

              <div ref={scrollRef}></div>
            </div>

]            <div className="p-4 flex gap-3 border-t">

              <input
                value={text}
                onChange={e => setText(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleSend()}
                className="flex-1 bg-white/10 text-white rounded-full px-4 py-2"
                placeholder="Type a message..."
              />

              <button
                onClick={handleSend}
                className="bg-green-500 text-white px-4 rounded-full"
              >
                Send
              </button>

            </div>

          </>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">
            Select a chat
          </div>
        )}

      </div>

    </div>
  );
}

export default ChatPage;