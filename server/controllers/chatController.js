import chatModel from "../models/chatModel.js";
import userModel from "../models/userModel.js";
import messageModel from "../models/messageModel.js";
import mongoose from "mongoose";

/* START CHAT */
export const startChat = async (req , res)=>{
  try {
    const currentUserId = req.userId;    
    const {receiverId} = req.body;

    if(currentUserId === receiverId){
      return res.json({success : false , message : " cannot chat with yourself"});
    }

    const currentUser = await userModel.findById(currentUserId);

    if(!currentUser.connections.includes(receiverId)){
      return res.json({
        success : false,
        message : "you can only chat with connected users"
      });
    }

    const existingChat = await chatModel.findOne({
      members : {$all : [currentUserId , receiverId]}
    });

    if(existingChat){
      return res.json({success : true , chat: existingChat});
    }

    const newChat = await chatModel.create({
      members : [currentUserId , receiverId]
    });

    res.json({success : true , chat : newChat})

  } catch(error){
    res.json({success : false , message : error.message});
  }
};


/* GET MY CHATS */
export const getMyChats = async (req, res) => {
  try {
    const userId = req.userId;

    const chats = await chatModel
      .find({ members: userId })
      .populate("members", "name profilePic");

    const chatsWithUnread = await Promise.all(
      chats.map(async (chat) => {

        const unreadCount = await messageModel.countDocuments({
          chatId: chat._id,
          sender: { $ne: userId },
          seen: false
        });

        return {
          ...chat.toObject(),
          unreadCount
        };
      })
    );

    res.json({
      success: true,
      chats: chatsWithUnread
    });

  } catch (error) {
    res.json({
      success: false,
      message: error.message
    });
  }
};


/* SEND MESSAGE */
export const sendMessage = async(req , res) =>{
  try {
    const {chatId , text} = req.body;

    const message = await messageModel.create({
      chatId,
      sender : req.userId,
      text,
      delivered: false,
      seen: false
    });

    res.json({success : true , message});

  } catch(error) {
    res.json({success : false , message : error.message});
  }
}


/* GET MESSAGES */
export const getMessages = async (req, res) => {
  try {
    const { chatId } = req.params;

    const messages = await messageModel
      .find({ chatId })
      .populate("sender", "name profilePic")
      .sort({ createdAt: 1 });

    res.json({
      success: true,
      messages
    });

  } catch (error) {
    res.json({
      success: false,
      message: error.message
    });
  }
};


export const markMessagesAsRead = async (req, res) => {
  try {
    const { chatId } = req.body;
    const userId = req.userId;

    await messageModel.updateMany(
      {
        chatId,
        sender: { $ne: userId },
        seen: false
      },
      {
        $set: { seen: true }
      }
    );

    res.json({
      success: true
    });

  } catch (error) {
    res.json({
      success: false,
      message: error.message
    });
  }
};


export const getUnreadCounts = async (req, res) => {
  try {
    const userId = req.userId;

    const userChats = await chatModel.find({ members: userId }).select('_id');
    const userChatIds = userChats.map(chat => chat._id);

    const unread = await messageModel.aggregate([
      {
        $match: {
          chatId: { $in: userChatIds },
          seen: false,
          sender: { $ne: new mongoose.Types.ObjectId(userId) }
        }
      },
      {
        $group: {
          _id: "$chatId",
          count: { $sum: 1 }
        }
      }
    ]);

    const unreadCounts = {};

    unread.forEach(item => {
      unreadCounts[item._id] = item.count;
    });

    res.json({
      success: true,
      unreadCounts
    });

  } catch (error) {
    res.json({
      success: false,
      message: error.message
    });
  }
};




// Purana waala code kuttiya kaa 
// import chatModel from "../models/chatModel.js";
// import userModel from "../models/userModel.js";
// import messageModel from "../models/messageModel.js";


// export const startChat = async (req , res)=>{
//   try {
// const currentUserId = req.userId;    
// const {receiverId} = req.body;
//     if(currentUserId === receiverId){
//       return res.json({success : false , message : " cannot chat with yourself"});
//     }
//     const currentUser = await userModel.findById(currentUserId);
//     if(!currentUser.connections.includes(receiverId)){
//       return res.json({
//         success : false,
//         message : "you can only chat with connected users"
//       });
//     }
//     const existingChat = await chatModel.findOne({
//       members : {$all : [currentUserId , receiverId]}
//     });
//     if(existingChat){
//       return res.json({success : true , chat: existingChat});
//     }
//     const newChat = await chatModel.create({
//       members : [currentUserId , receiverId]
//     });
//     res.json({success : true , chat : newChat})
//   }
//   catch(error){
//     res.json({success : false , message : error.message});
//   }
// };

// export const getMyChats = async (req, res) => {
//   try {
//     const userId = req.userId;

//     const chats = await chatModel
//       .find({ members: userId })
//       .populate("members", "name profilePic");

//     const chatsWithUnread = await Promise.all(
//       chats.map(async (chat) => {

//         const unreadCount = await messageModel.countDocuments({
//           chatId: chat._id,
//           sender: { $ne: userId }, // dusre user ke messages
//           seen: false
//         });

//         return {
//           ...chat.toObject(),
//           unreadCount
//         };
//       })
//     );

//     res.json({
//       success: true,
//       chats: chatsWithUnread
//     });

//   } catch (error) {
//     res.json({
//       success: false,
//       message: error.message
//     });
//   }
// };


// export const sendMessage = async(req , res) =>{
//   try {
//     const {chatId , text} = req.body;

//     const message = await messageModel.create({
//       chatId,
//       sender : req.userId,
//       text,
//       delivered: false,
//       seen: false
//     });

//     res.json({success : true , message});
//   }
//   catch(error) {
//     res.json({success : false , message : error.message});
//   }
// }


// export const getMessages = async (req, res) => {
//   try {
//     const { chatId } = req.params;

//     const messages = await messageModel
//       .find({ chatId })
//       .populate("sender", "name profilePic")
//       .sort({ createdAt: 1 });

//     res.json({
//       success: true,
//       messages
//     });

//   } catch (error) {
//     res.json({
//       success: false,
//       message: error.message
//     });
//   }
// };

// export const markMessagesAsRead = async (req, res) => {
//   try {
//     const { chatId } = req.body;
//     const userId = req.userId;

//     await messageModel.updateMany(
//       {
//         chatId,
//         sender: { $ne: userId },
//         seen: false
//       },
//       {
//         $set: { seen: true }
//       }
//     );

//     res.json({
//       success: true
//     });

//   } catch (error) {
//     res.json({
//       success: false,
//       message: error.message
//     });
//   }
// };