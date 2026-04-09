import userModel from '../models/userModel.js';
import cloudinary from "../config/cloudinary.js";
import postModel from '../models/postModel.js';
import notificationModel from "../models/notificationModel.js";

export const getUserData = async(req , res) =>{
  try{
    const userId = req.userId;
    const user = await userModel.findById(userId);
    if(!user){
      return res.json({success : false , message : 'User not found'});
    }
    return res.json({success : true , 
      userData : {
    _id: user._id,
    name: user.name,
    bio: user.bio,
    profilePic: user.profilePic,
    connections: user.connections,
    connectionRequests: user.connectionRequests,
    isAccountVerified: user.isAccountVerified
      } 
    } );
  }
  catch(error){
    res.json({success : false , message : error.message});
  }
}



export const updateProfile = async (req, res) => {
  try {
    const user = await userModel.findById(req.userId);

    if (!user) {
      return res.json({ success: false, message: "User not found" });
    }

    // Update bio safely
    if (typeof req.body.bio === "string") {
      user.bio = req.body.bio;
    }

    // Update profile pic only if valid string
    if (req.body.profilePic && req.body.profilePic.trim() !== "") {
      user.profilePic = req.body.profilePic;
    }

    await user.save();

    res.json({ success: true, message: "Profile updated" });

  } catch (error) {
    console.log("UPDATE ERROR:", error);
    res.json({ success: false, message: error.message });
  }
};


export const generateUploadSignature = async (req, res) => {
  try {
    const timestamp = Math.round(new Date().getTime() / 1000);

    const signature = cloudinary.utils.api_sign_request(
      {
        timestamp,
        folder: "travely_profiles",
      },
      process.env.CLOUD_API_SECRET
    );

    res.json({
      success: true,
      timestamp,
      signature,
      cloudName: process.env.CLOUD_NAME,
      apiKey: process.env.CLOUD_API_KEY,
    });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};


export const sendConnectionRequest = async (req, res)=> {
  try {
    const { userId } = req.body;
    const currentUserId = req.userId;

    if (userId === currentUserId) {
      return res.json({
        success: false,
        message: "Cannot connect to yourself"
      });
    }

    const receiver = await userModel.findById(userId);
    const sender = await userModel.findById(currentUserId);

    if (!receiver || !sender) {
      return res.json({
        success: false,
        message: "User not found"
      });
    }

    if (receiver.connections.some(
      id => id.toString() === currentUserId
    )) {
      return res.json({
        success: false,
        message: "Already connected"
      });
    }

    if (receiver.connectionRequests.some(
      id => id.toString() === currentUserId
    )) {
      return res.json({
        success: false,
        message: "Request already sent"
      });
    }

    receiver.connectionRequests.push(currentUserId);
    await receiver.save();

    await notificationModel.create({
      receiver: userId,
      sender: currentUserId,
      type: "connection_request",
    });

    res.json({
      success: true,
      message: "Request sent"
    });

  } catch (error) {
    res.json({
      success: false,
      message: error.message
    });
  }
};



export const acceptConnectionRequest = async (req, res) => {
  try {
    const { userId } = req.body; 
    const currentUserId = req.userId; 

    const currentUser = await userModel.findById(currentUserId);
    const sender = await userModel.findById(userId);

    if (!currentUser || !sender) {
      return res.json({ success: false, message: "User not found" });
    }

    if (!currentUser.connections.includes(userId)) {
      currentUser.connections.push(userId);
    }

    if (!sender.connections.includes(currentUserId)) {
      sender.connections.push(currentUserId);
    }

    currentUser.connectionRequests =
      currentUser.connectionRequests.filter(
        id => id.toString() !== userId
      );

    await currentUser.save();
    await sender.save();

    await notificationModel.create({
      receiver: userId,     
      sender: currentUserId,   
      type: "connection_accepted",
    });

    res.json({
      success: true,
      message: "Connection accepted"
    });

  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};


export const rejectConnectionRequest = async (req,res)=>{
  try {
    const {userId}  = req.body;
    const currentUserId = req.userId;

    const currentUser = await userModel.findById(currentUserId);

    currentUser.connectionRequests = currentUser.connectionRequests.filter(
      id => id.toString() !== userId
    );

    await currentUser.save();

    res.json({success : true , message:"Request rejected"});
  }
  catch(error){
    res.json({success : false , message : error.message});
  }
};


export const getPublicUserProfile = async (req,res)=>{
  try {
    const {id} = req.params ;
    const user = await userModel
           .findById(id)
           .select("-password -verifyOtp -resetOtp") 

           if(!user){
            return res.json({success : false , message : "user not ready"});
           }
           const posts = await postModel
                    .find({user:id})
                    .sort({createdAt : -1});


            res.json({
              success : true ,
              user ,
              posts
            });
       }
       catch(error){
        res.json({success : false , message : error.message});
       }
}


export const getAllUsers = async (req, res) => {
  try {
    const currentUserId = req.userId;

    const users = await userModel
      .find({ _id: { $ne: currentUserId } }) 
      .select("name bio profilePic connections");

    res.json({ success: true, users });

  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const getNotifications = async (req, res) => {
  try {
    const notifications = await notificationModel
      .find({ receiver: req.userId })
      .populate("sender", "name profilePic")
      .sort({ createdAt: -1 });

    res.json({ success: true, notifications });

  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};
export const deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;

    await notificationModel.findByIdAndDelete(id);

    res.json({ success: true });

  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};