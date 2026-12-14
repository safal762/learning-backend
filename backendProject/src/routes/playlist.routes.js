import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import {
  addVideoToPlaylist,
  createPlaylist,
  deletePlaylist,
  getPlaylistById,
  getUserPlaylists,
  removeVideoFromPlaylist,
  updatePlaylist,
} from "../controllers/playlist.controller";

const playlistRouter = Router();

playlistRouter.route("/create-Playlist").post(authMiddleware, createPlaylist);
playlistRouter.route("/get-userplaylist").get(authMiddleware, getUserPlaylists);
playlistRouter
  .route("/get-playlist-byid/:playlistId")
  .get(authMiddleware, getPlaylistById);
playlistRouter
  .route("/add-video-to-playlist/:playlistId/:videoId")
  .post(authMiddleware, addVideoToPlaylist);
playlistRouter
  .route("/remove-Video-From-Playlist/:playlistId/:videoId")
  .delete(authMiddleware, removeVideoFromPlaylist);
playlistRouter
  .route("/delete-playlist/:playlistId")
  .delete(authMiddleware, deletePlaylist);
playlistRouter
  .route("/update-playlist/:playlistId")
  .patch(authMiddleware, updatePlaylist);
export { playlistRouter };
