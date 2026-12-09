import asyncHandeler from "../utils/asyncHandeler.js";
import { apiError } from "../utils/ApiError.js";
import { User } from "../models/user.models.js";
import { fileUpload } from "../utils/cloudinary.js";
import { apiResponse } from "../utils/ApiResponse.js";
import jwt from "jsonwebtoken";

const generateRefreshAndAccessToken = async (userId) => {
  try {
    const user = await User.findById(userId);
    const accessToken = user.acessToken();
    const refreshToken = user.refreshToken();
    user.refreshTokens = refreshToken;
    await user.save({ validateBeforeSave: false }); // need await because we need to save the refresh token in database which can take time

    return { accessToken, refreshToken };
  } catch (error) {
    throw new apiError(
      500,
      "something went wrong while generating access and refresh tokens",
    );
  }
};

const registerUser = asyncHandeler(async (req, res) => {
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

  const { username, email, fullname, password } = req.body;

  if (
    [username, email, fullname, password].some((feild) => feild.trim() === "")
  ) {
    // some run loops and check weather the feild is empty or not as our condition and any one of the feild is empty then it stops and return the boolean value false
    throw new apiError("400", "all the feilds are required");
  }

  const existedUser = await User.findOne({ email }); // this is a mongoose method which checks the mongodb collection weather the user of that email exists or not if exixts then it send true and if not it send null
  if (existedUser) {
    throw new apiError("409", "user already exists");
  }

  const avatar = req.files?.avatar?.[0]?.path;
  const coverimage = req.files?.coverImage?.[0]?.path;

  if (!avatar) {
    throw new apiError(404, "avtar is required");
  }

  const avtarLocalStore = await fileUpload(avatar);
  const coverImageLocalStore = coverimage ? await fileUpload(coverimage) : null;

  if (!avtarLocalStore) {
    throw new apiError("404", "avtar is required");
  }

  const user = await User.create({
    username,
    coverImage: coverImageLocalStore?.url || "",
    avatar: avtarLocalStore.url,
    password,
    email,
    fullname,
  });

  const userCreated = await User.findById(user._id).select(
    "-password -refreshTokens", // removes the password and refreshTokens form the response
  );

  if (!userCreated) {
    throw new apiError(500, "something went wrong while regestring the user");
  }
  return res
    .status(200)
    .json(new apiResponse(201, userCreated, "user sucessfully created")); // sending the response
});

const loginUser = asyncHandeler(async (req, res) => {
  // get the data form req.body
  // check username or email is entered or not
  // find the user
  // validate password
  // generate the refresh and access token
  // send cookies

  const { username, email, password } = req.body;
  if (!email) {
    throw new apiError(400, "username or email is requied");
  }

  const user = await User.findOne({
    $or: [{ email }, { username }], // find the user using email or username
  });

  if (!user) {
    throw new apiError(404, "user not found");
  }

  const isPasswordValid = user.isPasswordCorrect(password);
  if (!isPasswordValid) {
    throw new apiError(401, "enter the correct password");
  }
  const { accessToken, refreshToken } = await generateRefreshAndAccessToken(
    user._id,
  ); // because it is an async function

  // we called the database before generateRefreshAndAccessToken so we need to call the database using findOne or findById or we can assign the refresh tokens in it directly
  const logedInUser = await User.findById(user._id).select(
    "-password -refreshTokens",
  );

  const options = {
    // here we are doing options for cookies // cookies can be accessed from frontend and can be changed to prevent it we use options and with this cookies can be changed only from the server
    httpOnly: true,
    secure: true,
  };
  return res
    .status(200)
    .cookie("accessToken", accessToken, options) // accessToken is name another accesToken is variable which holds accessToken values and third one is options which carry options of cookie
    .cookie("refreshToken", refreshToken, options)
    .json(
      new apiResponse(
        201,
        {
          user: logedInUser,
          refreshToken,
          accessToken,
        },
        "user logggedIn sucessfully",
      ),
    );
});

const logoutUser = asyncHandeler(async (req, res) => {
  await User.findByIdAndUpdate(
    // mongoose function to find user and update it
    req.user._id, // using middleware to access the id
    {
      $set: {
        // $set updates the value of the field
        refreshTokens: undefined,
      },
    },
    {
      new: true, // make sure that the new value is comming
    },
  );

  const options = {
    httpOnly: true,
    secure: true,
  };
  return res
    .status(200)
    .clearCookie("accessToken", options) // removes the cookies from the browser
    .clearCookie("refreshToken", options)
    .json(new apiResponse(201, {}, "logout sucessfully"));
});

const accessAndRefreshToken = asyncHandeler(async (req, res) => {
  // we are using this because this automatically refresh/creates the refresh token by checking access tokens
  try {
    const token = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!token) {
      throw new apiError(401, "invalid access token");
    }

    const decodedToken = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);

    const user = await User.findById(decodedToken._id);

    if (!user) {
      throw new apiError(404, "user not found");
    }

    if (!(token === user.refreshTokens)) {
      throw new apiError(401, "token is invalid or used");
    }
    const { accessToken, refreshToken } = await generateRefreshAndAccessToken(
      user._id,
    );

    const options = {
      httpOnly: true,
      secure: true,
    };

    return res
      .status(200)
      .cookie("accessToken", accessToken, options)
      .cookie("refreshToken", refreshToken, options)
      .json(
        201,
        {
          accessToken,
          refreshToken,
        },
        "user loggedin sucessfully using tokens",
      );
  } catch (error) {
    throw new apiError(
      500,
      "something went wrong whhile refreshing refresh tokens",
    );
  }
});

const changePassword = asyncHandeler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  if (!oldPassword) {
    throw new apiError(400, "enter the oldPassword");
  }

  if (!newPassword) {
    throw new apiError(400, "enter the newPassword");
  }

  const user = User.findById(req.user);

  if (!user) {
    throw new apiError(404, "user not found");
  }

  const isPasswordCorrect = await user.isPasswordCorrect(oldPassword);

  if (!isPasswordCorrect) {
    throw new apiError(401, "password is incorrec");
  }

  user.password = newPassword;
  await user.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(new apiResponse(201, {}, "password updated sucessfully"));
});

const getCurrentUser = asyncHandeler(async (req, res) => {
  return res
    .status(200)
    .json(new apiResponse(201, req?.user, "got current user sucessfully"));
});

const updateUserInfo = asyncHandeler(async (req, res) => {
  const { fullname, email } = req.body;

  if (!fullname || !email) {
    throw new apiError(400, "enter fullname  and email");
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: {
        username,
        password,
      },
    },
    {
      new: true,
    },
  ).select("-password -refreshTokens");

  if (!user) {
    throw new apiError(404, "user not found");
  }

  return res
    .status(200)
    .json(new apiResponse(201, user, "updated sucessfully"));
});

const updateAvatar = asyncHandeler(async (req, res) => {
  const avatarUser = req.file; // comes from user when uplodes the image to change avatar

  if (!avatarUser) {
    throw new apiError(404, "avatar image not found");
  }

  const avatar = await fileUpload(avatarUser); // uploding in cloudinary

  if (!avatar) {
    throw new apiError(
      500,
      "something went wrong while uploding files in cloudinary",
    );
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: {
        avatar: avatar.url,
      },
    },
    {
      new: true,
    },
  ).select("-password -refreshTokens");

  if (!user) {
    throw new apiError(404, "user not found");
  }

  return res.status(200).json(201, user, "avatar updated sucessfully");
});

const updateCoverImage = asyncHandeler(async (req, res) => {
  const coverImageUser = req.file;

  if (!coverImageUser) {
    throw new apiError(404, "image not found");
  }

  const coverImage = await fileUpload(coverImageUser); // uploding files in cloudinary

  if (!coverImageUser) {
    throw new apiError(
      500,
      "something went song while uploding image in cloudinary",
    );
  }

  const user = User.findByIdAndUpdate(
    req.user._id,
    {
      $set: coverImage.url,
    },
    {
      new: true,
    },
  ).select("-password -refreshTokens");

  if (!user) {
    throw new apiError(404, "user not found");
  }

  return res
    .status(200)
    .json(new apiResponse(201, user, "coverImage updated sucessfully"));
});

const subscriberAndSubscription = asyncHandeler(async (req, res) => {
  const { username } = req.params; // we get the value of username through email whene some one search something

  if (!username?.trim()) {
    throw new apiError(400, "username not found");
  }

  // aggeration pipeline

  const channel = await User.aggregate([
    {
      $match: {
        username: username?.toLowerCase(),
      },
    },
    {
      $lookup: {
        from: "subscriptions",
        localField: "_id", // subscriber id
        foreginField: "channel", // channel id
        as: "subscribers",
      },
    },
    {
      $lookup: {
        from: "subscriptions",
        localField: "_id", // channel id
        foreginField: "subscribers", // subscriber id
        as: "channel",
      },
    },
    {
      $addFields: {
        // addFields add the feilds in the user document
        // counts the total number of both subscribers and channel subscribe to
        totalSubscribers: {
          $size: "$subscribers", // using $ because this has become feild
        },
        totalChannelSubscribed: {
          $size: "$channel",
        },
        isSubscribed: {
          $cond: {
            if: { in: [req.user._id, "$subscribers.subscribe"] },
            then: true,
            else: false,
          },
        },
      },
    },
    {
      $project: {
        // here the keys with the value 1 passes in frontend
        fullname: 1,
        username: 1,
        email: 1,
        avatar: 1,
        coverImage: 1,
        totalSubscribers: 1,
        totalChannelSubscribed: 1,
        isSubscribed: 1,
      },
    },
  ]);
  if (!channel?.length) {
    throw new apiError("404", "no channel found");
  }

  return res
    .status(200)
    .json(
      new apiResponse(201, channel[0], "subscriber calculated sucessfully"),
    );
});

const getWatchHistory = asyncHandeler(async (req, res) => {
  const user = await User.aggregate([
    {
      $match: {
        _id: new mongoose.Types.ObjectId(req.user._id), // we get our id here and we use this id and the id present in document to get the sorted value
      },
    },
    {
      $lookup: {
        from: "videos", // search in video collection
        localField: "watchHistory", // use the id from the user watch history
        foreignField: "_id", // compare the user watch history id  to  the video collection id
        as: "watchHistory", // store matching vedio documents in watch history
        pipeline: [
          // here we are writting the sub pipeline // we write if we check our frist lookup and just after that we also want data from another document also
          {
            $lookup: {
              from: "users", // search in user collection
              localField: "owner", // use video owner id
              foreignField: "_id", // compare video owner id with user id
              as: "owner", // store the matching document in owner
              pipeline: [
                {
                  $project: {
                    username: 1,
                    fullname: 1,
                    avatar: 1,
                  },
                },
              ],
            },
          },
          {
            $addFields: {
              owner: {
                $frist: "$owner",
              },
            },
          },
        ],
      },
    },
  ]);

  return res
    .status(200)
    .json(
      new apiResponse(
        201,
        user[0].watchHistory,
        "watch history fetched sucessfully",
      ),
    );
});

export {
  registerUser,
  loginUser,
  logoutUser,
  accessAndRefreshToken,
  changePassword,
  getCurrentUser,
  updateUserInfo,
  updateAvatar,
  updateCoverImage,
  subscriberAndSubscription,
  getWatchHistory,
};
