import asyncHandeler from "../utils/asyncHandeler.js";
import { apiError } from "../utils/ApiError.js";
import {Video} from "../models/video.models.js"
import { apiResponse } from "../utils/ApiResponse.js";
import mongoose, { plugin } from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";
import { fileUpload } from "../utils/cloudinary.js";

const getAllVideos=asyncHandeler(async(req,res)=>{
const videos= await Video.aggregate([
    {
        $match:{
            owner:new mongoose.Types.ObjectId(req.user._id)
        }
    },
    {
        $lookup:{
            from:"users",
            localField:"owner",
            foreignField:"_id",
            as:"viedoDetails",
            pipeline:[
                {
                    $project:{
                        username:1
                    }
                }
            ]
        }
    },{
        $unwind:"$viedoDetails"
    }
])

if(videos.length === 0){
    throw new apiError(500,"video not found")
}

const paginateOptions={
    limit:10,// number of documents available in page 
    page:1, //starting page
    sort:{
        createdAt:-1 // gets the vidoes in desending order // if createdAt is used gives value in ascending order
    }
}

const pagination= await Video.aggregatePaginate(videos,paginateOptions) // to use this we need to use plugin in video schema also

return res
.status(200)
.json(new apiResponse(200,
    pagination,
    "fetched all the videos as pagination"
))

})

const publishAVideo=asyncHandeler(async(req,res)=>{
    const {title,description,}=req.body

    if(!title){
        throw new apiError(400,"title is required")
    }

    if(!description){
        throw new apiError(400,"discription is required")
    }

    const localVideo=req.files?.video?.[0]?.path
    const localThumbnail=req.files?.thumbnail?.[0]?.path

    if((!localVideo || !localThumbnail)){
        throw new apiError(400,"both video and thumbnai are required")
    }

    const uploadVideo= await fileUpload(localVideo)
    const uploadThumbnail= await fileUpload(localThumbnail)

    if((!uploadVideo || !uploadThumbnail)){
        throw new apiError(400,"video or thumbanil not found ")
    }

    const video= await Video.create({
        videoFile:uploadVideo?.secure_url, // returns https url of uploded file // url returns http url 
        thumbnail:uploadThumbnail?.secure_url,
        owner:req.user._id,
        title:title,
        description:description,
        views:0,
        isPublished:true,
    })

    if(!video){
        throw new apiError(500,"something went wrong while uploading a video")
    }

    return res
    .status(200)
    .json(new apiResponse(200,
        video,
        "video uploded sucessfully"
    ))
})
export {getAllVideos,publishAVideo}