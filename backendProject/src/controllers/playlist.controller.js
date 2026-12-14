import asyncHandeler from "../utils/asyncHandeler.js";
import { apiError } from "../utils/ApiError.js";
import { Playlist } from "../models/playlist.model.js";
import { Video } from "../models/video.models.js";
import { apiResponse } from "../utils/ApiResponse.js";
import mongoose from "mongoose";

const createPlaylist = asyncHandeler(async (req, res) => {
  const { name, description } = req.body;

  if (!name || !description) {
    throw new apiError(400, "name and description are required");
  }

  const playlist = await Playlist.create({
    owner: req.user._id,
    name,
    description,
  });

  if (!playlist) {
    throw new apiError(400, "playlist not found");
  }

  return res
    .status(200)
    .json(new apiResponse(200, playlist, "play list created sucessfully"));
});

const getUserPlaylists = asyncHandeler(async (req, res) => {
  const userPlaylist = await Playlist.aggregate([
    {
      $match: {
        owner: new mongoose.Types.ObjectId(req.user._id),
      },
    },
    {
      $lookup: {
        from: "videos",
        localField: "videos",
        foreignField: "_id",
        as: "playlistVideos",
        pipeline: [
          {
            $project: {
              title: 1,
              description: 1,
              thumbnail: 1,
              videoFile: 1,
              views: 1,
            },
          },
        ],
      },
    },
  ]);
  if (userPlaylist.length === 0) {
    throw new apiError(400, "playlist not found");
  }

  return res
    .status(200)
    .json(new apiResponse(200, userPlaylist, "fetched user playlists"));
});

const getPlaylistById = asyncHandeler(async (req, res) => {
  const { playlistId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(playlistId)) {
    throw new apiError(400, "Invalid playlist ID");
  }

  const playlist = await Playlist.aggregate([
    {
      $match: {
        _id: new mongoose.Types.ObjectId(playlistId),
      },
    },
    {
      $lookup: {
        from: "videos",
        localField: "videos",
        foreignField: "_id",
        as: "playlistVideos",
        pipeline: [
          {
            $project: {
              title: 1,
              description: 1,
              thumbnail: 1,
              videoFile: 1,
              views: 1,
            },
          },
        ],
      },
    },
  ]);

  if (playlist.length === 0) {
    throw new apiError(404, "Playlist not found");
  }

  return res
    .status(200)
    .json(new apiResponse(200, playlist[0], "Playlist fetched successfully"));
});

const addVideoToPlaylist = asyncHandeler(async (req, res) => {
  const { playlistId } = req.params;
  const { videoId } = req.params;
  if (!new mongoose.Types.ObjectId.isValid(playlistId)) {
    throw new apiError(400, "id is not valid");
  }

  if (!new mongoose.Types.ObjectId.isValid(videoId)) {
    throw new apiError(400, "id is not valid");
  }

  const addVideo = await Playlist.findByIdAndUpdate(
    playlistId,
    {
      $addToSet: {
        // add the videos field and assign it with the given viedo it as we didnot created the document including videos and adding it now
        videos: videoId,
      },
    },
    {
      new: true,
    },
  );

  if (!addVideo) {
    throw new apiError(500, "something went wrong while adding video");
  }

  return res
    .status(200)
    .json(new apiError(200, addVideo, "video added sucessfully"));
});

const removeVideoFromPlaylist = asyncHandeler(async (req, res) => {
  const { playlistId } = req.params;
  const { videoId } = req.params;

  if (!new mongoose.Types.ObjectId.isValid(playlistId)) {
    throw new apiError(400, "id is not valid");
  }

  if (!new mongoose.Types.ObjectId.isValid(videoId)) {
    throw new apiError(400, "id is not valid");
  }

  const video = await Playlist.findByIdAndUpdate(
    playlistId,
    {
      $pull: {
        videos: videoId, // it removes the matching id vedio from videos array of playlist
      },
    },
    {
      new: true,
    },
  );

  if (!removeVideo) {
    throw new apiError(400, "no video found");
  }
  await video.deleteOne();

  return res
    .status(200)
    .json(new apiResponse(200, {}, "video deleted sucessfully"));
});

const deletePlaylist = asyncHandeler(async (req, res) => {
  const { playlistId } = req.params;

  if (!new mongoose.Types.ObjectId.isValid(playlistId)) {
    throw new apiError(400, "id is not valid");
  }

  const playlist = await Playlist.findById(playlistId);

  if (!playlist) {
    throw new apiError(400, "playlist not found");
  }

  if (playlist.owner.toString() != req.user._id.toString()) {
    throw new apiError(400, "you are not the owner of playlist");
  }

  await playlist.deleteOne();

  return res
    .status(200)
    .json(new apiResponse(200, {}, "playlist deleted sucessfully"));
});

const updatePlaylist = asyncHandeler(async (req, res) => {
  const { playlistId } = req.params;
  const { title, description } = req.body;
  if (!new mongoose.Types.ObjectId.isValid(playlistId)) {
    throw new apiError(400, "id is not valid");
  }

  if (!title || !description) {
    throw new apiError(400, "title and description is required");
  }

  const playlist = await Playlist.findByIdAndUpdate(
    playlistId,
    {
      $set: {
        title,
        description,
      },
    },
    {
      new: true,
    },
  );

  if (!playlist) {
    throw new apiError(400, "playlist not found");
  }

  return res
    .status(200)
    .json(new apiResponse(200, playlist, "playlist updated sucessfully"));
});

export {
  createPlaylist,
  getUserPlaylists,
  getPlaylistById,
  addVideoToPlaylist,
  removeVideoFromPlaylist,
  deletePlaylist,
  updatePlaylist,
};
