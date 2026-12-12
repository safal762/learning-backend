import asyncHandeler from "../utils/asyncHandeler.js";
import { apiError } from "../utils/ApiError.js";
import { apiResponse } from "../utils/ApiResponse.js";
import { Tweet } from "../models/tweet.model.js";
import mongoose from "mongoose";

const createTweet = asyncHandeler(async (req, res) => {
  const { content } = req.body; // gets the tweet content from input or field

  if (!content?.trim()) {
    throw new apiError(400, "content not found");
  }

  const tweet = await Tweet.create({
    owner: req.user._id,
    content: content,
  });

  if (!tweet) {
    throw new apiError(400, "something went wrong while creating the tweet");
  }

  return res
    .status(200)
    .json(new apiResponse(200, tweet, "tweet sucessfully made"));
});

const getUserTweets = asyncHandeler(async (req, res) => {
  const tweet = await Tweet.aggregate([
    {
      $match: {
        owner: new mongoose.Types.ObjectId(req.user._id), // returns all the matched document
      },
    },
  ]);

  if (tweet.length === 0) {
    throw new apiError(400, "tweet not found");
  }

  return res
    .status(200)
    .json(new apiResponse(200, tweet, "tweet fetched aucessfully"));
});

const updateTweet = asyncHandeler(async (req, res) => {
  const { tweetId } = req.params;
  const { newContent } = req.body;

  if (!new mongoose.Types.ObjectId.isValid(tweetId)) {
    throw new apiError(401, "id is not valid");
  }
  if (!newContent) {
    throw new apiError(400, "enter the new content");
  }

  const tweet = await Tweet.findById(tweetId);

  if (tweet) {
    if (tweet.owner.toString() != req.user._id.toString()) {
      throw new apiError(401, "user is not the owner of this tweet");
    }
  } else {
    throw new apiError(400, "tweet not found");
  }

  tweet.content = newContent;
  await tweet.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(new apiResponse(200, tweet, "updated tweet sucessfully"));
});

const deleteTweet = asyncHandeler(async (req, res) => {
  const { tweetId } = req.params;

  if (!new mongoose.Types.ObjectId.isValid(tweetId)) {
    throw new apiError(400, "id is not valid");
  }

  const tweet = await Tweet.findById(tweetId);

  if (!tweet) {
    throw new apiError(400);
  }

  if (tweet.owner.toString() != req.user._id.toString()) {
    throw new apiError(400, "you are not the owner of this tweet");
  }

  await tweet.deleteOne();

  return res
    .status(200)
    .json(new apiResponse(200, {}, "tweet deleted sucessfully"));
});

export { createTweet, getUserTweets, updateTweet, deleteTweet };
