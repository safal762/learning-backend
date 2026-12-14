import asyncHandeler from "../utils/asyncHandeler.js";
import { apiError } from "../utils/ApiError.js";
import { Video } from "../models/video.models.js";
import { apiResponse } from "../utils/ApiResponse.js";
import mongoose from "mongoose";
import { fileUpload } from "../utils/cloudinary.js";

const getAllVideos = asyncHandeler(async (req, res) => {
  const videos = await Video.aggregate([
    {
      $match: {
        owner: new mongoose.Types.ObjectId(req.user._id),
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "owner",
        foreignField: "_id",
        as: "viedoDetails",
        pipeline: [
          {
            $project: {
              username: 1,
            },
          },
        ],
      },
    },
    {
      $unwind: "$viedoDetails",
    },
  ]);

  if (videos.length === 0) {
    throw new apiError(500, "video not found");
  }

  const paginateOptions = {
    limit: 10, // number of documents available in page
    page: 1, //starting page
    sort: {
      createdAt: -1, // gets the vidoes in desending order // if createdAt is used gives value in ascending order
    },
  };

  const pagination = await Video.aggregatePaginate(videos, paginateOptions); // to use this we need to use plugin in video schema also

  return res
    .status(200)
    .json(
      new apiResponse(200, pagination, "fetched all the videos as pagination"),
    );
});

const publishAVideo = asyncHandeler(async (req, res) => {
  const { title, description } = req.body;

  if (!title) {
    throw new apiError(400, "title is required");
  }

  if (!description) {
    throw new apiError(400, "discription is required");
  }

  const localVideo = req.files?.video?.[0]?.path;
  const localThumbnail = req.files?.thumbnail?.[0]?.path;

  if (!localVideo || !localThumbnail) {
    throw new apiError(400, "both video and thumbnai are required");
  }

  const uploadVideo = await fileUpload(localVideo);
  const uploadThumbnail = await fileUpload(localThumbnail);

  if (!uploadVideo || !uploadThumbnail) {
    throw new apiError(400, "video or thumbanil not found ");
  }

  const video = await Video.create({
    videoFile: uploadVideo?.secure_url, // returns https url of uploded file // url returns http url of uploded file
    thumbnail: uploadThumbnail?.secure_url,
    owner: req.user._id,
    title: title,
    description: description,
    views: 0,
    isPublished: true,
  });

  if (!video) {
    throw new apiError(500, "something went wrong while uploading a video");
  }

  return res
    .status(200)
    .json(new apiResponse(200, video, "video uploded sucessfully"));
});

const getVideoById = asyncHandeler(async (req, res) => {
  const { videoId } = req.params;

  if (!new mongoose.Types.ObjectId.isValid(videoId)) {
    throw new apiError(400, "id is not valid");
  }

  const video = await Video.findByIdAndUpdate(
    videoId,
    {
      $inc: {
        views: 1,
      },
    },
    {
      new: true,
    },
  );

  if (!video) {
    throw new apiError(400, "video not found");
  }

  return res
    .status(200)
    .json(new apiResponse(200, video, "fetched video sucessfully"));
});

const updateVideo = asyncHandeler(async (req, res) => {
  const { videoId } = req.params;
  const { title, description } = req.body;
  const videoFile = req.file?.path;

  if (!title || !description) {
    throw new apiError(400, "title or description not found");
  }

  if (!videoFile) {
    throw new apiError(400, "video not found");
  }
  if (!new mongoose.Types.ObjectId.isValid(videoId)) {
    throw new apiError(400, "id is not valid");
  }

  const uploadVideo = await fileUpload(videoFile);

  if (!uploadVideo) {
    throw new apiError(500, "something went wrong while uploading the video");
  }

  const video = await Video.findByIdAndUpdate(
    videoId,
    {
      $set: {
        title,
        description,
        videoFile: uploadVideo?.secure_url,
      },
    },
    {
      new: true,
    },
  );

  if (!video) {
    throw new apiError(500, "something went wrong while updating video");
  }

  return res
    .status(200)
    .json(new apiResponse(200, video, "video updated sucessfully"));
});

const deleteVideo = asyncHandeler(async (req, res) => {
  const { videoId } = req.params;

  if (!new mongoose.Types.ObjectId.isValid(videoId)) {
    throw new apiError(400, "id is not valid");
  }

  const video = await Video.findById(videoId);

  if (!video) {
    throw new apiError(400, "video not found");
  }

  if (video.owner.toString() != req.user._id.toString()) {
    throw new apiError(401, "you are not the owner of the video");
  }

  await video.deleteOne();

  return res
    .status(200)
    .json(new apiResponse(200, {}, "video deleted sucessfully"));
});

const togglePublishStatus = asyncHandeler(async (req, res) => {
  const { videoId } = req.params;
  if (!new mongoose.Types.ObjectId.isValid(videoId)) {
    throw new apiError(400, "id is not valid");
  }
  const video = await Video.findOne({
    _id: videoId,
    owner: req.user._id, // if we used publish true here then we will not be able to publish it again
  });

  if (!video) {
    throw new apiError(400, "video not found");
  }

  video.isPublished = !video.isPublished;
  await video.save();

  return res
    .status(200)
    .json(new apiResponse(200, video, "video toggeled sucessfully"));
});
export {
  getAllVideos,
  publishAVideo,
  getVideoById,
  updateVideo,
  deleteVideo,
  togglePublishStatus,
};
