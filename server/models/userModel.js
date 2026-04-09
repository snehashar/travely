import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name :{type:String, required:true},
    email :{type:String, required:true, unique:true},
    password :{type:String, required:true },
    bio: {type : String , default : ""},
    profilePic : {type : String , default : ""}, 
    connections:[{type : mongoose.Schema.Types.ObjectId , ref:"user"}],
    connectionRequests:[{type: mongoose.Schema.Types.ObjectId , ref : "user"}],

    lastSeen: {
      type: Date,
      default: Date.now
    },

    verifyOtp : {type: String , default: ''},
    verifyOtpExpireAt : { type : Number , default: 0},
    isAccountVerified : { type : Boolean , default: false},
    resetOtp : {type : String , default: ''},
    resetOtpExpireAt : { type : Number , default: 0}

})

const userModel = mongoose.models.user || mongoose.model("user", userSchema);
export default userModel;