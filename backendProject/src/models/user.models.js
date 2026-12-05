import mongoose, { Schema } from "mongoose";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

const userSchema = new Schema(
  {
    username: {
      type: String,
      required: [true, "username is required"], // we can use array in required setting its value and error message
      unique: true,
      lowercase: true,
      trim: true,
      index: true, // index is used to optimized something that can be used for search
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: [true, "email is required"],
    },
    fullName: {
      type: String,
      required: true,
      trim: [true, "fullname is required"],
    },
    avatar: {
      type: String, // cloudaniry url
          required: [true, "avtar is required"],
    },
    coverImage: {
      type: String, // cloudaniry url
    },
    watchHistory: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "video",
      },
    ],
    password: {
      type: String,
      required: [true, "password is required"],
    },
    refreshTokens: {
      type: String,
    },
  },
  { timestamps: true },
);

userSchema.pre("save", async function (next) {
  // here we do not use the arrow function because it doesnot have access of this
  if (!this.isModified("password")) return next(); // if password is modified then if is not executed as we reveresed the conditioin using !
  this.password = await bcrypt.hash(this.password, 10);
  next();
}); // pre is a middleware which accepts   // here pre executes just before something is going to be saved in database

userSchema.methods.isPasswordCorrect = async function (password) {
  // custom methods in mongoose
  return await bcrypt.compare(password, this.password); // returns boolean values  // uses the data stored in database
};
userSchema.methods.acessToken = function () {  
  return jwt.sign(
    {
      _id: this._id,
      email: this.email,
      username: this.username,
    },  // this frist parameter is payload // simply means data 
    process.env.ACCESS_TOKEN_SECRET,
    {
     expiresIn: ACCESS_TOKEN_EXPIRY,
    },
  );
};

userSchema.methods.refreshToken = function () {
  return(jwt.sign(
    {
      _id: this._id,
    },
    process.env.REFRESH_TOKEN_SECRET,
    {
     expiresIn: REFRESH_TOKEN_EXPIRY,
    },
  ))
};
export const User = mongoose.model("User", userSchema);
