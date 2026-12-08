import mongoose,{Schema} from "mongoose"

const subscriptionSchema=new Schema({
    subscriber:{
        type:Schema.Types.ObjectId, // one who subscribes
        ref:"User"
    },
    channel:{
        type:Schema.Types.ObjectId, // one whose channel is subscribed by subscriber 
        ref:"User"
    }
},{timestamps:true})

export const Subscription=mongoose.model("Subscription",subscriptionSchema)