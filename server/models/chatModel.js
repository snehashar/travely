import mongoose from "mongoose";

const chatSchema = new mongoose.Schema(
  {
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true,
      }
    ]
  },
  { timestamps: true }
);

export default mongoose.model("chat", chatSchema);