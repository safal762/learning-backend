import { User } from "../models/user.models.js";
import { apiError } from "../utils/ApiError.js";
import { apiResponse } from "../utils/ApiResponse.js";
import asyncHandeler from "../utils/asyncHandeler.js";
import jwt from "jsonwebtoken";

export const authMiddleware = asyncHandeler(async (req, res, next) => {
  // we are writting middleware so next is required // if res is not being used the we can just write _ instead of it
  try {
    const token =
      req.cookies?.accessToken ||
      req.header("Authorization")?.replace("Bearer", "");

    if (!token) {
      throw new apiError(401, "invalid token ");
    }

    const decodeduser = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

    const user = await User.findById(decodeduser?._id).select(
      "-password -refreshTokens",
    );

    if (!user) {
      throw new apiError("404", "user not found");
    }

    req.user = user;
    next();
    return new apiResponse(200, {}, "user accesed sucessfully ");
  } catch (error) {
    throw new apiError(401, error?.message, "invalid access token ");
  }
});
