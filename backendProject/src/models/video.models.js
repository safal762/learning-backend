import mongoose, { Schema } from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";

const videoSchema = new Schema(
  {
    videoFile: {
      type: String, // cloudaniry
      required: true,
    },
    thumbnail: {
      type: String, // cloudaniry
      required: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    description: {
      type: Number,
      required: true,
    },
    views: {
      type: Number,
    },
    isPublished: {
      type: Boolean,
    },
  },
  { timestamps: true },
);

videoSchema.plugin(mongooseAggregatePaginate);
export const Video = mongoose.model("Video", videoSchema);
