import asyncHandeler from "../utils/asyncHandeler.js";
import { apiError } from "../utils/ApiError.js";
import { Like } from "../models/like.model";
import { apiResponse } from "../utils/ApiResponse.js";
import mongoose from "mongoose";

const toggleCommentLike = asyncHandeler(async (req, res) => {
  const { commentId } = req.params; // here we get comment id from url
  let liked = false;
  if (!commentId) {
    throw new apiError(400, "no comment found");
  }

  const isLiked = await Like.findOne({
    // we find user using comment id and likedBy id
    comments: commentId,
    likedBy: req.user._id, // we get userId from middleware auth.middleware
  });

  if (isLiked) {
    await Like.findByIdAndDelete(isLiked._id);
  } else {
    await Like.create({
      comments: commentId,
      likedBy: req.user._id,
    });
    liked = true;
  }

  return res
    .status(200)
    .json(
      new apiResponse(
        200,
        liked,
        liked ? "liked sucessfully" : "disliked sucessfully ",
      ),
    );
});

const toggleTweetLike = asyncHandeler(async (req, res) => {
  const { tweetId } = req.params; // we get tweet id from url
  let liked = false;
  if (!tweetId) {
    throw new apiError(400, "tweet not found");
  }

  const isLiked = await Like.findOne({
    tweets: tweetId,
    likedBy: req.user._id,
  });

  if (isLiked) {
    await Like.findByIdAndDelete(isLiked._id);
  } else {
    await Like.create({
      tweets: tweetId,
      likedBy: req.user._id,
    });
    liked = true;
  }
  return res
    .status(200)
    .json(
      new apiResponse(
        200,
        liked,
        liked ? "liked sucessfully" : "unliked sucessfully",
      ),
    );
});

const toggleVideoLike = asyncHandeler(async (req, res) => {
  const { videoId } = req.params; // gets video id from url
  let liked = false;
  if (!videoId) {
    throw new apiError(400, "video not found");
  }

  const isLiked = await Like.findOne({
    video: videoId,
    likedBy: req.user._id,
  });

  if (isLiked) {
    await Like.findByIdAndDelete(isLiked._id); // here isLiked._id is used beause id the like is found then it returs an document containing its own id
  } else {
    await Like.create({
      video: videoId,
      likedBy: req.user._id, // here isliked._id is not exists and we use req.user._id which is actual loggedin user id
    });
    liked = true;
  }

  return res
    .status(200)
    .json(
      new apiResponse(
        200,
        liked,
        liked ? "liked sucessfully" : "disliked sucessfully",
      ),
    );
});

const getLikedVideos = asyncHandeler(async (req, res) => {
  const likedVideos = await Like.aggregate([
    {
      $match: {
        likedBy: mongoose.Types.ObjectId(req.user._id),
        video: {
          $exists: true, // if video exists in the document then only it will return the document of like video
        },
      },
    },
    {
      $lookup: {
        from: "videos",
        localField: "video",
        foreignField: "_id",
        as: "likedVideos",
      },
    },
    {
      $unwind: "$likedVideos",
    },
  ]);
  if (likedVideos.length === 0) {
    // [] empty array is also considered truthy in js so we use .length
    throw new apiError(400, "videos not found");
  }
  return res
    .status(200)
    .json(new apiResponse(200, likedVideos, "fetched like videos sucessfully"));
});

export { toggleCommentLike, toggleTweetLike, toggleVideoLike, getLikedVideos };
