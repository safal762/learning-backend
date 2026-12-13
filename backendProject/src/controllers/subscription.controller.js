import asyncHandeler from "../utils/asyncHandeler.js";
import { apiError } from "../utils/ApiError.js";
import { Subscription } from "../models/subscriber.models.js";
import { apiResponse } from "../utils/ApiResponse.js";
import mongoose from "mongoose";

const getAllVideos = asyncHandeler(async (req, res) => {
  const videos = await Subscription.aggregate([
    {
      $match: {
        subscriber: new mongoose.Types.ObjectId(req.user.id),
      },
    },
    {
      $lookup: {
        from: "videos",
        localField: "channel",
        foreignField: "owner",
        as: "videosSubscribed",
      },
    },
    {
      $unwind: "$videosSubscribed",
    },
  ]);
  if (videos.length === 0) {
    throw new apiError(500, "something went wrong while getting the videos");
  }

  return res
    .status(200)
    .json(
      new apiResponse(200, videos, "fetched all subscribed videos sucessfully"),
    );
});

const toggleSubscription = asyncHandeler(async (req, res) => {
  const { channelId } = req.params;
  let subscribed = false;
  if (!new mongoose.Types.ObjectId.isValid(channelId)) {
    throw new apiError(400, "id is not valid");
  }

  const subscription = await Subscription.findOne({
    // need to findOne to find the document using both condition
    subscriber: req.user._id,
    channel: channelId,
  });

  if (subscription) {
    await Subscription.findByIdAndDelete(subscription._id);
  } else {
    await Subscription.create({
      subscriber: req.user._id,
      channel: channelId,
    });
    subscribed = true;
  }

  return res
    .status(200)
    .json(
      new apiResponse(
        200,
        subscription,
        subscribed ? "subscribed sucessfully" : "unsubscribed sucessfully",
      ),
    );
});

const getUserChannelSubscribers = asyncHandeler(async (req, res) => {
  const channelSubscriber = await Subscription.aggregate([
    {
      $match: {
        channel: new mongoose.Types.ObjectId(req.user._id),
      },
    },
    {
      $count: "totalSubscribers",
    },
  ]);

  if (channelSubscriber.length === 0) {
    throw new apiError(400, "no subscriber found ");
  }

  return res
    .status(200)
    .json(new apiResponse(200, channelSubscriber, "fetched total subscribers"));
});

const getSubscribedChannels = asyncHandeler(async (req, res) => {
  const channels = await Subscription.aggregate([
    {
      $match: {
        subscriber: new mongoose.Types.ObjectId(req.user._id),
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "channel",
        foreignField: "_id",
        as: "subscribedChannels",
        pipeline: [
          {
            $project: {
              username: 1,
              avatar: 1,
            },
          },
        ],
      },
    },
    {
      $unwind: "$subscribedChannels",
    },
  ]);

  if (channels.length === 0) {
    throw new apiError(400, "channels not found");
  }

  return res
    .status(200)
    .json(
      new apiResponse(
        200,
        channels,
        "fetched all subscribed channels sucessfully",
      ),
    );
});
export {
  getAllVideos,
  toggleSubscription,
  getUserChannelSubscribers,
  getSubscribedChannels,
};
