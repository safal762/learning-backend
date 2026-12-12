import asyncHandeler from "../utils/asyncHandeler.js";
import { apiError } from "../utils/ApiError.js";
import { apiResponse } from "../utils/ApiResponse.js";
import { Comment } from "../models/comments.mode.js";
import mongoose from "mongoose";

const getVideoComments = asyncHandeler(async (req, res) => {
  const { videoId } = req.params;
  const videoComments = await Comment.aggregate([
    {
      $match: {
        video: new mongoose.Types.ObjectId(videoId), // returns the matched documents as we get video id from url and return all the matched documents using aggregation pipline
      },
    },
  ]);

  if (videoComments.length === 0) {
    throw new apiError(400, "video comments not found");
  }

  return res
    .status(200)
    .json(new apiResponse(200, videoComments, "comments sucessfully fetched "));
});

const addComment = asyncHandeler(async (req, res) => {
  const { content } = req.body; // we get this from input field/form
  const { videoId } = req.params; // when user click the vidoe to watch then we pass the video id in url
  if (!content) {
    throw new apiError(401, "please enter the content");
  }
  if (!videoId) {
    throw new apiError(400, "no video found");
  }

  const comment = await Comment.create({
    video: videoId,
    owner: req.user._id,
    content: content,
  });

  if (!comment) {
    throw new apiError(500, "something went worng while creating comment");
  }

  return res
    .status(200)
    .json(new apiResponse(200, comment, "comment created sucessfully"));
});

const updateComment = asyncHandeler(async (req, res) => {
  const { newContent } = req.body; // new comment content
  const { commentId } = req.params; // gets the id of comment which user want to update

  if (!new mongoose.Types.ObjectId.isValid(commentId)) {
    // checks weather the comment id is valid or not
    throw new apiError(400, " id is not valid");
  }

  const comment = await Comment.findById(commentId);

  if (!comment) {
    throw new apiError(400, "comment not found");
  }

  if (comment.owner.toString() != req.user._id.toString()) {
    // compares the id of owner of the comment document and authenticated user
    throw new apiError(401, "you do not how the ownership of this comment ");
  }

  comment.content = newContent;
  await comment.save({ validateBeforeSave: false }); // save updated comment in database

  return res
    .status(200)
    .json(new apiResponse(200, comment, "comment updated sucessfully"));
});

const deleteComment = asyncHandeler(async (req, res) => {
  const { commentId } = req.params; // we get comment id from url

  if (!new mongoose.Types.ObjectId.isValid(commentId)) {
    throw new apiError(400, "id is not valid");
  }

  const comment = await Comment.findById(commentId);

  if (!comment) {
    throw new apiError(400, "no comment found");
  }

  if (comment.owner.toString() != req.user._id.toString()) {
    // checks weather the delete operation is done by owner or not
    throw new apiError(401, "you are not the owner of this comment");
  }

  const deleteComment = await comment.deleteOne();

  if (!deleteComment) {
    throw new apiError(500, "something went wrong while deleting comment ");
  }

  return res
    .status(200)
    .json(new apiResponse(200, {}, "comment deleted sucessfully"));
});

export { getVideoComments, addComment, updateComment, deleteComment };
