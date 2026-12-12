import {asyncHandeler} from "../utils/asyncHandeler.js"
import {apiResponse} from "../utils/ApiResponse.js"
const healthcheck=asyncHandeler(async(req,res)=>{
    return res
    .status(200)
    .json(new apiResponse(200,
        {},
        "everything is perfectly fine "
    ))
})

export {healthcheck}