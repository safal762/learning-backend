import asyncHandeler from "../utils/asyncHandeler.js";
import { apiError } from "../utils/ApiError.js";
import { apiResponse } from "../utils/ApiResponse.js";
import mongoose from "mongoose";
import { Subscription } from "../models/subscriber.models.js";
import {Video} from "../models/video.models.js"
import {Like} from "../models/playlist.model.js"

const getChannelStats = asyncHandeler(async (req, res) => {

    const userId = new mongoose.Types.ObjectId(req.user._id);

    // 1. Get total subscribers
    const totalSubscribers = await Subscription.countDocuments({
        channel: userId
    });

    // 2. Get total videos uploaded
    const totalVideos = await Video.countDocuments({
        owner: userId
    });

    // 3. Calculate total views
    const views = await Video.aggregate([
        {
            $match: {
                owner: userId
            }
        },
        {
            $group: {
                _id: null,
                totalViews: {
                    $sum: "$views"
                }
            }
        }
    ]);

    const totalViews = views[0]?.totalViews || 0;

    // 4. Calculate total likes on channel videos
    const likes = await Like.aggregate([
        {
            $match: {
                video: { $exists: true }
            }
        },
        {
            $lookup: {
                from: "videos",
                localField: "video",
                foreignField: "_id",
                as: "videoDetails"
            }
        },
        {
            $unwind: "$videoDetails"
        },
        {
            $match: {
                "videoDetails.owner": userId
            }
        },
        {
            $count: "totalLikes"
        }
    ]);

    const totalLikes = likes[0]?.totalLikes || 0;

    // Send response
    return res
        .status(200)
        .json(
            new apiResponse(
                200,
                {
                    totalSubscribers,
                    totalVideos,
                    totalViews,
                    totalLikes
                },
                "Channel statistics fetched successfully"
            )
        );
});

export {getChannelStats}