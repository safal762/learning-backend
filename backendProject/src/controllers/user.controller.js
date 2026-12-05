import asyncHandeler from "../utils/asyncHandeler.js";
import { apiError } from "../utils/ApiError.js";
import User from '../models/user.models.js'
import { fileUpload } from "../utils/cloudinary.js";
import apiResponse from '../utils/ApiResponse.js'

const registerUser=asyncHandeler(async(req,res)=>{
    // res.status(200).json({ // res is an object and status is a method provided by express.js 
    //     message:"ok"
    // })

    // steps to follow for the user controller

    // accept the data from the user feilds,
    // validate the data,
    // check wether the user exists or not 
    // check for images check for avtar 
    // upload the images in cloudinary 
    // create user object - create entry in db 
    // remove password and refresh token feilds from response 
    // check for user creation 
    // return response 

    const {username,email,fullname,avtar,coverImage,password}=req.body
    console.log(username,email)

    if([username,email,fullname,password,avtar,coverImage].some((feild)=> feild.trim()==="")){  // some run loops and check weather the feild is empty or not as our condition and any one of the feild is empty then it stops and return the boolean value false
        throw new apiError("400","all the feilds are required")
    }

      const existedUser=  await User.findone({email}) // this is a mongoose method which checks the mongodb collection weather the user of that email exists or not if exixts then it send true and if not it send null 
      if(existedUser){
        throw new apiError('409',"user already exists")
      }

     const avatar= await req.files?.avtar?.path
   const coverimage= await  req.files?.coverImage?.path

   if(!avatar){
    throw new apiError(404,"avtar is required")
   }

   const avtarLocalStore= await fileUpload(avatar)
   const coverImageLocalStore= await fileUpload(coverimage)

   if(!avtarLocalStore){
    throw new apiError("404","avtar is required")
   }

  const user= await User.Create({
        username,
        coverImage:coverimage.url,
        avtar:avtar.url,
        password,
        email,
        fullname
    })

   const userCreated= await user.findById(user._id).select(
        "-password -refreshTokens"  // removes the password and refreshTokens form the response 
    )

    if(!userCreated){
         new apiError(500,"something went wrong while regestring the user")
    }
    return res.status(200).json(new apiResponse(201,"user sucessfully created")) // sending the response 
    
})

export {registerUser}