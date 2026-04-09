import React, { useState, useContext, useEffect } from "react";
import { AppContent } from "../context/AppContext";
import axios from "axios";
import { toast } from "react-toastify";
import RequestCard from "../components/RequestCard";

function Profile() {
  const { userData, backendUrl, getUserData } =
    useContext(AppContent);

  const [bio, setBio] = useState("");
  const [profilePic, setProfilePic] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (userData?.bio) {
      setBio(userData.bio);
    }
  }, [userData]);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const { data } = await axios.get(
          `${backendUrl}/api/user/notifications`,
          { withCredentials: true }
        );

        if (data.success) {
          setNotifications(data.notifications);
        }
      } catch (error) {
        console.log(error);
      }
    };

    if (userData) fetchNotifications();
  }, [userData]);

  const deleteNotification = async (id) => {
    try {
      await axios.delete(
        `${backendUrl}/api/user/notifications/${id}`,
        { withCredentials: true }
      );

      setNotifications(prev =>
        prev.filter(n => n._id !== id)
      );

    } catch (error) {
      console.log(error);
    }
  };

  const uploadToCloudinary = async (file) => {
    const { data } = await axios.get(
      `${backendUrl}/api/user/upload-signature`,
      { withCredentials: true }
    );

    const formData = new FormData();
    formData.append("file", file);
    formData.append("api_key", data.apiKey);
    formData.append("timestamp", data.timestamp);
    formData.append("signature", data.signature);
    formData.append("folder", "travely_profiles");

    const cloudResponse = await axios.post(
      `https://api.cloudinary.com/v1_1/${data.cloudName}/image/upload`,
      formData,
      { withCredentials: false }
    );

    return cloudResponse.data.secure_url;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      let imageUrl = userData?.profilePic || null;

      if (profilePic) {
        imageUrl = await uploadToCloudinary(profilePic);
      }

      const { data } = await axios.post(
        `${backendUrl}/api/user/update-profile`,
        { bio, profilePic: imageUrl },
        { withCredentials: true }
      );

      if (data.success) {
        toast.success("Profile updated!");
        await getUserData();
      } else {
        toast.error(data.message);
      }

    } catch (error) {
      console.log(error);
      toast.error("Update failed");
    } finally {
      setLoading(false);
    }
  };

  return (
  <div className="relative min-h-screen flex justify-center px-4 py-12">

    <div className="fixed inset-0 -z-10">
      <div className="absolute inset-0 bg-black"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,197,94,0.25),transparent_60%)]"></div>
    </div>

    <div className="w-full max-w-3xl bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-xl p-6 sm:p-10 text-white">

      <button
        onClick={() => window.history.back()}
        className="mb-6 px-4 py-1 text-sm bg-white/10 rounded-full border border-white/20 hover:bg-white/20"
      >
        ← Back
      </button>

      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 sm:gap-8">

        <div className="relative group">
          {previewImage || userData?.profilePic ? (
            <img
              src={previewImage || userData.profilePic}
              className="w-28 h-28 sm:w-36 sm:h-36 rounded-full object-cover shadow-lg"
            />
          ) : (
            <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-full bg-green-500 flex items-center justify-center text-white text-3xl font-bold">
              {userData?.name?.[0]?.toUpperCase()}
            </div>
          )}

          <label className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-full opacity-0 group-hover:opacity-100 cursor-pointer">
            Change
            <input
              type="file"
              hidden
              onChange={(e) => {
                const file = e.target.files[0];
                setProfilePic(file);
                if (file) setPreviewImage(URL.createObjectURL(file));
              }}
            />
          </label>
        </div>

        <div className="text-center sm:text-left">

          <div className="flex items-center justify-center sm:justify-start gap-2">
            <h2 className="text-2xl sm:text-3xl font-bold">
              {userData?.name}
            </h2>

            {userData?.isAccountVerified && (
              <span className="text-green-400">✔</span>
            )}
          </div>

          <p className="text-gray-300 mt-2 text-sm">
            {userData?.bio || "No bio added yet."}
          </p>

          <div className="flex justify-center sm:justify-start gap-8 mt-4">
            <div>
              <p className="font-semibold">{userData?.connections?.length || 0}</p>
              <p className="text-xs text-gray-400">Connections</p>
            </div>

            <div>
              <p className="font-semibold">{userData?.connectionRequests?.length || 0}</p>
              <p className="text-xs text-gray-400">Requests</p>
            </div>
          </div>

        </div>
      </div>

      {userData?.connectionRequests?.length > 0 && (
        <>
          <div className="border-t border-white/20 my-8"></div>

          <h3 className="text-lg font-semibold mb-4">
            Connection Requests
          </h3>

          <div className="space-y-4">
            {userData.connectionRequests.map((requestId) => (
              <RequestCard key={requestId} userId={requestId} />
            ))}
          </div>
        </>
      )}

      {notifications.length > 0 && (
        <>
          <div className="border-t border-white/20 my-8"></div>

          <h3 className="text-lg font-semibold mb-4">
            Notifications
          </h3>

          <div className="space-y-3">
            {notifications.map((n) => (
              <div
                key={n._id}
                className="bg-white/10 p-4 rounded-xl flex justify-between items-center"
              >
                <p className="text-sm">
                  <strong>{n.sender.name}</strong>{" "}
                  {n.type === "connection_request"
                    ? "sent you a request"
                    : "accepted your request"}
                </p>

                <button
                  onClick={() => deleteNotification(n._id)}
                  className="text-red-400"
                >
                  ✖
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      <div className="border-t border-white/20 my-8"></div>

      <form onSubmit={handleSubmit}>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows="3"
          className="w-full bg-white/10 border border-white/20 rounded-xl p-3 text-white"
        />

        <button
          type="submit"
          disabled={loading}
          className="mt-4 px-6 py-2 bg-green-500 rounded-full shadow-lg"
        >
          {loading ? "Updating..." : "Save Changes"}
        </button>
      </form>

    </div>
  </div>
);
}

export default Profile;