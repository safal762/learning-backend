import asyncHandeler from "../utils/asyncHandeler.js";


const registerUser=asyncHandeler((req,res)=>{
    res.status(200).json({ // res is an object and status is a method provided by express.js 
        message:"ok"
    })
})

export {registerUser}