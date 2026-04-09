import React, { useState, useContext } from "react";
import { AppContent } from "../context/AppContext";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom"; 
function CreatePost() {
  const { backendUrl } = useContext(AppContent);
  const navigate = useNavigate(); 

  const [caption, setCaption] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const uploadToCloudinary = async (file) => {
    const { data } = await axios.get(
      `${backendUrl}/api/user/upload-signature`,
      { withCredentials: true }
    );

    if (!data.success) throw new Error("Signature failed");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("api_key", data.apiKey);
    formData.append("timestamp", data.timestamp);
    formData.append("signature", data.signature);
    formData.append("folder", "travely_posts");

    const cloudAxios = axios.create();

    const cloudResponse = await cloudAxios.post(
      `https://api.cloudinary.com/v1_1/${data.cloudName}/image/upload`,
      formData
    );

    return {
      url: cloudResponse.data.secure_url,
      type: cloudResponse.data.resource_type,
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!file) return toast.error("Select media");

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("caption", caption);
      formData.append("media", file);

      const { data } = await axios.post(
        `${backendUrl}/api/post/create`,
        formData,
        {
          withCredentials: true,
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (data.success) {
        toast.success("Post created");
        setCaption("");
        setFile(null);
        setPreview(null);
      } else {
        toast.error(data.message);
      }

    } catch (error) {
      console.error(error);
      toast.error("Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 py-10">

      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-black"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,197,94,0.25),transparent_60%)]"></div>
      </div>

      <button
        onClick={() => navigate(-1)}
        className="absolute top-6 left-6 px-4 py-2 rounded-full 
        bg-white/10 border border-white/20 text-white 
        hover:bg-white/20 transition"
      >
        ← Back
      </button>

      <form
        onSubmit={handleSubmit}
        className="w-full max-w-xl p-6 sm:p-8 rounded-2xl 
        bg-white/10 backdrop-blur-xl border border-white/20 
        shadow-[0_0_40px_rgba(0,0,0,0.6)] text-white"
      >

        <h2 className="text-2xl font-bold mb-6 text-center">
          Create Post
        </h2>

        {preview && (
          <div className="mb-5 rounded-xl overflow-hidden border border-white/20">
            {file?.type.startsWith("video") ? (
              <video
                src={preview}
                controls
                className="w-full max-h-[400px] object-cover"
              />
            ) : (
              <img
                src={preview}
                alt="Preview"
                className="w-full max-h-[400px] object-cover"
              />
            )}
          </div>
        )}

        <label className="block mb-4 cursor-pointer">
          <div className="w-full text-center py-3 rounded-xl border border-dashed border-white/30 bg-white/5 hover:bg-white/10 transition">
            Upload Image / Video
          </div>
          <input
            type="file"
            accept="image/*,video/*"
            hidden
            onChange={(e) => {
              const selected = e.target.files[0];
              setFile(selected);
              if (selected) {
                setPreview(URL.createObjectURL(selected));
              }
            }}
          />
        </label>

        <textarea
          placeholder="Write your caption..."
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          rows="3"
          className="w-full bg-white/10 border border-white/20 rounded-xl p-3 
          outline-none placeholder-gray-300 text-white"
        />

        <button
          disabled={loading}
          className="mt-6 w-full py-3 rounded-full font-semibold
          bg-gradient-to-r from-green-400 to-green-500
          shadow-[0_0_25px_rgba(34,197,94,0.6)]
          hover:scale-105 transition"
        >
          {loading ? "Posting..." : "Post"}
        </button>

      </form>
    </div>
  );
}

export default CreatePost;